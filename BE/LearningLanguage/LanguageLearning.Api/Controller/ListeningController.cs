using Listening.Application.Common;
using Listening.Application.Features.CreateExercise;
using Listening.Application.Features.GetExercise;
using Listening.Application.Features.GetExercises;
using Listening.Application.Features.SubmitAttempt;
using Listening.Application.Features.UpdateExercise;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SharedKernel.Result;
using System.Security.Claims;

namespace LanguageLearning.Api.Controller
{
    [Route("listening")]
    [ApiController]
    [Authorize]
    public class ListeningController : ControllerBase
    {
        private const long MaxFileBytes = 25 * 1024 * 1024;
        private static readonly HashSet<string> AllowedExtensions = new(StringComparer.OrdinalIgnoreCase)
        {
            ".mp3", ".wav", ".m4a", ".ogg", ".webm", ".mp4"
        };

        private readonly IMediator _mediator;
        public ListeningController(IMediator mediator)
        {
            _mediator = mediator;
        }

        public class CreateExerciseForm
        {
            public IFormFile? File { get; set; }
            public string Title { get; set; } = string.Empty;
            public string LanguageCode { get; set; } = string.Empty;
            public int BlankRatio { get; set; }
            public bool PreferContentWords { get; set; } = true;
            public int DurationSec { get; set; }
        }

        public class UpdateExerciseRequest
        {
            public string Title { get; set; } = string.Empty;
            public List<UpdateSentenceItem> Sentences { get; set; } = new();
        }

        public class SubmitAttemptRequest
        {
            public int Score { get; set; }
            public int TotalBlanks { get; set; }
        }

        private bool TryGetUserId(out int userId)
        {
            return int.TryParse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value, out userId);
        }

        // Tạo bài: upload audio, gọi Whisper, đục lỗ.
        [HttpPost("exercises")]
        [Consumes("multipart/form-data")] //Kiểu body dùng để gửi file lên từ request
        public async Task<IActionResult> Create([FromForm] CreateExerciseForm form, CancellationToken cancellationToken)
        {
            if (!TryGetUserId(out var userId))
                return Unauthorized();
            if (form.File is null || form.File.Length == 0)
                return Invalid("Audio file is required.");
            if (form.File.Length > MaxFileBytes)
                return Invalid("Audio file is too large (max 25 MB).");
            if (!AllowedExtensions.Contains(Path.GetExtension(form.File.FileName)))
                return Invalid("Unsupported audio format.");

            var file = form.File;
            var result = await _mediator.Send(new CreateExerciseCommand
            {
                UserId = userId,
                Title = form.Title,
                LanguageCode = form.LanguageCode,
                BlankRatio = form.BlankRatio,
                PreferContentWords = form.PreferContentWords,
                DurationSeconds = form.DurationSec,
                FileName = file.FileName,
                // Mỗi lần gọi trả về một stream mới (handler đọc file nhiều lần).
                OpenAudio = file.OpenReadStream
            }, cancellationToken);

            return ToActionResult(WithAbsoluteAudioUrl(result));
        }

        // Lịch sử: các bài người dùng đã tải lên và phân tích (mới nhất trước).
        [HttpGet("exercises")]
        public async Task<IActionResult> List(CancellationToken cancellationToken)
        {
            if (!TryGetUserId(out var userId))
                return Unauthorized();

            var result = await _mediator.Send(new GetExercisesQuery { UserId = userId }, cancellationToken);
            return ToActionResult(result);
        }

        [HttpGet("exercises/{exerciseId:int}")]
        public async Task<IActionResult> Get(int exerciseId, CancellationToken cancellationToken)
        {
            if (!TryGetUserId(out var userId))
                return Unauthorized();

            var result = await _mediator.Send(new GetExerciseQuery { UserId = userId, ExerciseId = exerciseId }, cancellationToken);
            return ToActionResult(WithAbsoluteAudioUrl(result));
        }

        // Lưu chỉnh sửa ở màn review (sửa chữ, bật/tắt lỗ).
        [HttpPut("exercises/{exerciseId:int}")]
        public async Task<IActionResult> Update(int exerciseId, [FromBody] UpdateExerciseRequest body, CancellationToken cancellationToken)
        {
            if (!TryGetUserId(out var userId))
                return Unauthorized();

            var result = await _mediator.Send(new UpdateExerciseCommand
            {
                UserId = userId,
                ExerciseId = exerciseId,
                Title = body.Title,
                Sentences = body.Sentences
            }, cancellationToken);
            return ToActionResult(result);
        }

        [HttpPost("exercises/{exerciseId:int}/attempts")]
        public async Task<IActionResult> SubmitAttempt(int exerciseId, [FromBody] SubmitAttemptRequest body, CancellationToken cancellationToken)
        {
            if (!TryGetUserId(out var userId))
                return Unauthorized();

            var result = await _mediator.Send(new SubmitAttemptCommand
            {
                UserId = userId,
                ExerciseId = exerciseId,
                Score = body.Score,
                TotalBlanks = body.TotalBlanks
            }, cancellationToken);
            return ToActionResult(result);
        }

        private IActionResult Invalid(string message)
            => BadRequest(ResultBase<bool>.Failure(new Error("Listening.Validation.File", message)));

        // Ánh xạ Error.Code của Application sang mã HTTP mà FE đang xử lý (429 = hết lượt phân tích).
        private IActionResult ToActionResult<T>(ResultBase<T> result)
        {
            if (result.IsSuccess)
                return Ok(result);

            var code = result.Error.Code;
            if (code == ListeningErrors.NotFound.Code)
                return NotFound(result);
            if (code == ListeningErrors.QuotaExceeded.Code)
                return StatusCode(StatusCodes.Status429TooManyRequests, result);
            if (code == ListeningErrors.ProviderBusy.Code)
                return StatusCode(StatusCodes.Status503ServiceUnavailable, result);
            if (code == ListeningErrors.NoSpeech.Code)
                return UnprocessableEntity(result);
            if (code.StartsWith("Listening.Validation", StringComparison.Ordinal))
                return BadRequest(result);

            return StatusCode(StatusCodes.Status500InternalServerError, result);
        }

        // AudioUrl lưu trong DB là đường dẫn tương đối; FE chạy ở origin khác nên cần URL tuyệt đối để phát audio.
        private ResultBase<ExerciseResponse> WithAbsoluteAudioUrl(ResultBase<ExerciseResponse> result)
        {
            if (result.IsSuccess && result.Value is { } exercise && exercise.AudioUrl.StartsWith('/'))
                exercise.AudioUrl = $"{Request.Scheme}://{Request.Host}{exercise.AudioUrl}";
            return result;
        }
    }
}
