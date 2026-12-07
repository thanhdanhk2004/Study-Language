using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using Writing.Application.Features.GetParagraphHistory;
using Writing.Application.Features.GetParagraphSubmission;
using Writing.Application.Features.GetParagraphTopic;
using Writing.Application.Features.GetParagraphUsage;
using Writing.Application.Features.GetSentence;
using Writing.Application.Features.SubmitPragraph;

namespace LanguageLearning.Api.Controller
{

    [Route("writing")]
    [ApiController]
    public class WritingController : ControllerBase
    {
        private readonly IMediator _mediator;
        public WritingController(IMediator mediator)
        {
            _mediator = mediator;
        }

        // GET /writing/sentence?language=en&level=1
        [HttpGet("sentence")]
        [Authorize]
        public async Task<IActionResult> GetSentence([FromQuery] GetSentenceQuery query, CancellationToken cancellationToken)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId == null)
                return Unauthorized();
            var result = await _mediator.Send(query, cancellationToken);
            return result.IsSuccess ? Ok(result) : BadRequest(result);
        }

        // GET /writing/paragraphs/usage
        [HttpGet("paragraphs/usage")]
        [Authorize]
        public async Task<IActionResult> GetParagraphUsage(CancellationToken cancellationToken)
        {
            if (!TryGetUserId(out var userId))
                return Unauthorized();
            var result = await _mediator.Send(new GetParagraphUsageQuery(userId), cancellationToken);
            return result.IsSuccess ? Ok(result) : BadRequest(result);
        }

        // GET /writing/paragraphs/topic?level=1&language=en
        [HttpGet("paragraphs/topic")]
        [Authorize]
        public async Task<IActionResult> GetParagraphTopic([FromQuery] int level, [FromQuery] string language, CancellationToken cancellationToken)
        {
            if (!TryGetUserId(out var userId))
                return Unauthorized();
            var result = await _mediator.Send(new GetParagraphTopicQuery(userId, level, language), cancellationToken);
            return result.IsSuccess ? Ok(result) : BadRequest(result);
        }

        // POST /writing/paragraphs
        [HttpPost("paragraphs")]
        [Authorize]
        public async Task<IActionResult> SubmitParagraph([FromBody] SubmitParagraphCommand command, CancellationToken cancellationToken)
        {
            if (!TryGetUserId(out var userId))
                return Unauthorized();
            command.UserId = userId;
            var result = await _mediator.Send(command, cancellationToken);
            if (result.IsSuccess)
                return Ok(result);

            return result.Error.Code switch
            {
                "daily_limit_exceeded" => StatusCode(StatusCodes.Status429TooManyRequests, result),
                "grading_failed" => StatusCode(StatusCodes.Status503ServiceUnavailable, result),
                _ => BadRequest(result)
            };
        }


        // GET /writing/paragraphs/history
        [HttpGet("paragraphs/history")]
        [Authorize]
        public async Task<IActionResult> GetParagraphHistory(CancellationToken cancellationToken)
        {
            if (!TryGetUserId(out var userId))
                return Unauthorized();
            var result = await _mediator.Send(new GetParagraphHistoryQuery(userId), cancellationToken);
            return result.IsSuccess ? Ok(result) : BadRequest(result);
        }

        // GET /writing/paragraphs/history/12
        [HttpGet("paragraphs/history/{submissionId:int}")]
        [Authorize]
        public async Task<IActionResult> GetParagraphSubmission(int submissionId, CancellationToken cancellationToken)
        {
            if (!TryGetUserId(out var userId))
                return Unauthorized();
            var result = await _mediator.Send(new GetParagraphSubmissionQuery(userId, submissionId), cancellationToken);
            if (result.IsSuccess)
                return Ok(result);
            return result.Error.Code == "submission_not_found" ? NotFound(result) : BadRequest(result);
        }
        private bool TryGetUserId(out int userId) =>
            int.TryParse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value, out userId);
    }
}
