using Flashcard.Application.Features.Flashcards.Create;
using Flashcard.Application.Features.Flashcards.Delete;
using Flashcard.Application.Features.Flashcards.Get;
using Flashcard.Application.Features.Flashcards.GetList;
using Flashcard.Application.Features.Flashcards.Update;
using Flashcard.Application.Features.FlashcardProgress.Update;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace LanguageLearning.Api.Controller
{
    [ApiController]
    public class FlashcardController : ControllerBase
    {
        private readonly IMediator _mediator;
        public FlashcardController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpGet]
        [Route("/flashcard/{flashcardId}")]
        [Authorize]
        public async Task<IActionResult> GetFlashcard(int flashcardId)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrEmpty(userId))
                return Unauthorized();

            var query = new GetFlashcardQuery();
            query.FlashcardId = flashcardId;
            query.UserId = int.Parse(userId);
            var result = await _mediator.Send(query);
            return Ok(result);
        }

        [HttpGet]
        [Route("/flashcards/{flashcardSetId}")]
        [Authorize]
        public async Task<IActionResult> GetFlashcardsBySet(int flashcardSetId)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrEmpty(userId))
                return Unauthorized();
            var query = new GetListFlashcardCommand();
            query.flashcardSetId = flashcardSetId;
            query.UserId = int.Parse(userId);
            var result = await _mediator.Send(query);
            return Ok(result);
        }

        [HttpPost]
        [Route("/flashcard")]
        [Authorize]
        public async Task<IActionResult> CreateFlashcard([FromBody] CreateFlashcardCommand command)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrEmpty(userId))
                return Unauthorized();
            command.UserId = int.Parse(userId);
            var result = await _mediator.Send(command);
            return Ok(result);
        }

        [HttpDelete]
        [Route("/flashcard/{flashcardId}")]
        [Authorize]
        public async Task<IActionResult> DeleteFlashcard(int flashcardId)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrEmpty(userId))
                return Unauthorized();
            var command = new DeleteFlashcardCommand();
            command.FlashcardId = flashcardId;
            command.UserId = int.Parse(userId);
            var result = await _mediator.Send(command);
            return Ok(result);
        }

        [HttpPut]
        [Route("/flashcard")]
        [Authorize]
        public async Task<IActionResult> UpdateFlashcard([FromBody] UpdateFlashcardCommand command)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrEmpty(userId))
                return Unauthorized();
            command.UserId = int.Parse(userId);
            var result = await _mediator.Send(command);
            return Ok(result);
        }

        [HttpPut]
        [Route("/flashcard/{flashcardId}/progress")]
        [Authorize]
        public async Task<IActionResult> UpdateFlashcardProgress(int flashcardId, [FromBody] UpdateFlashcardProgressCommand command)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrEmpty(userId))
                return Unauthorized();
            command.FlashcardId = flashcardId;
            command.UserId = int.Parse(userId);
            var result = await _mediator.Send(command);
            return Ok(result);
        }
    }
}
