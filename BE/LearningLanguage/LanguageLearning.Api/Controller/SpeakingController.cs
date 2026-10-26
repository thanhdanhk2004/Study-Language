using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Speaking.Application.Features.EndConversation;
using Speaking.Application.Features.GetCharacters;
using Speaking.Application.Features.GetConversation;
using Speaking.Application.Features.GetConversations;
using Speaking.Application.Features.GetLanguages;
using Speaking.Application.Features.SendUserTurn;
using Speaking.Application.Features.StartConversation;
using System.Security.Claims;

namespace LanguageLearning.Api.Controller
{
    [Route("speaking")]
    [ApiController]
    [Authorize]
    public class SpeakingController : ControllerBase
    {
        private const long MaxAudioBytes = 10 * 1024 * 1024;
        private readonly IMediator _mediator;
        public SpeakingController(IMediator mediator)
        {
            _mediator = mediator;
        }

        public class StartConversationRequest
        {
            public int CharacterId { get; set; }
            public string LanguageCode { get; set; } = string.Empty;
            public string? Topic { get; set; }
            public string? VoiceId { get; set; }
        }

        public class SendTurnForm
        {
            public IFormFile? Audio { get; set; }
            public string? Text { get; set; }
            public string? VoiceId { get; set; }
        }

        private bool TryGetUserId(out int userId)
        {
            return int.TryParse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value, out userId);
        }

        [HttpGet("characters")]
        public async Task<IActionResult> GetCharacters()
        {
            return Ok(await _mediator.Send(new GetCharactersQuery()));
        }

        [HttpGet("languages")]
        public async Task<IActionResult> GetLanguages()
        {
            return Ok(await _mediator.Send(new GetLanguagesQuery()));
        }

        [HttpPost("conversations")]
        public async Task<IActionResult> StartConversation([FromBody] StartConversationRequest body)
        {
            if (!TryGetUserId(out var userId))
                return Unauthorized();
            var result = await _mediator.Send(new StartConversationCommand
            {
                UserId = userId,
                CharacterId = body.CharacterId,
                LanguageCode = body.LanguageCode,
                Topic = body.Topic,
                VoiceId = body.VoiceId
            });
            return Ok(result);
        }

        [HttpPost("conversations/{conversationId}/turns")]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> SendTurn(int conversationId, [FromForm] SendTurnForm form)
        {
            if (!TryGetUserId(out var userId))
                return Unauthorized();
            if (form.Audio == null && string.IsNullOrWhiteSpace(form.Text))
                return BadRequest("Provide either an audio file or text.");
            if (form.Audio != null && form.Audio.Length > MaxAudioBytes)
                return BadRequest("Audio file is too large (max 10 MB).");

            await using var audioStream = form.Audio?.OpenReadStream();
            var result = await _mediator.Send(new SendUserTurnCommand
            {
                UserId = userId,
                ConversationId = conversationId,
                Text = form.Text,
                Audio = audioStream,
                AudioFileName = form.Audio?.FileName,
                VoiceId = form.VoiceId
            });
            return Ok(result);
        }

        [HttpPost("conversations/{conversationId}/end")]
        public async Task<IActionResult> EndConversation(int conversationId)
        {
            if (!TryGetUserId(out var userId))
                return Unauthorized();
            return Ok(await _mediator.Send(new EndConversationCommand { UserId = userId, ConversationId = conversationId }));
        }

        [HttpGet("conversations")]
        public async Task<IActionResult> GetConversations([FromQuery] int page = 1, [FromQuery] int pageSize = 10)
        {
            if (!TryGetUserId(out var userId))
                return Unauthorized();
            return Ok(await _mediator.Send(new GetConversationsQuery { UserId = userId, Page = page, PageSize = pageSize }));
        }

        [HttpGet("conversations/{conversationId}")]
        public async Task<IActionResult> GetConversation(int conversationId)
        {
            if (!TryGetUserId(out var userId))
                return Unauthorized();
            return Ok(await _mediator.Send(new GetConversationQuery { UserId = userId, ConversationId = conversationId }));
        }
    }
}
