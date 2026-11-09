using Flashcard.Application.Features.FlashcardSet.Create;
using Flashcard.Application.Features.FlashcardSet.Delete;
using Flashcard.Application.Features.FlashcardSet.Get;
using Flashcard.Application.Features.FlashcardSet.GetList;
using Flashcard.Application.Features.FlashcardSet.Merge;
using Flashcard.Application.Features.FlashcardSet.Update;
using Flashcard.Application.Features.FlashcardProgress.Get;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace LanguageLearning.Api.Controller
{
    [Route("flashcard-set")]
    [ApiController]
    public class FlashcardSetController : ControllerBase
    {
        private readonly IMediator _meidatR;
        public FlashcardSetController(IMediator mediator)
        {
            _meidatR = mediator;
        }

        [HttpPost]
        [Authorize]
        public async Task<IActionResult> AddFlashcardSet([FromBody] CreateFlashcarSetCommand flashcardSetCommand)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId == null)
                return Unauthorized();
            flashcardSetCommand.UserID = int.Parse(userId);
            var result = await _meidatR.Send(flashcardSetCommand);
            return Ok(result);
        }

        [HttpPost]
        [Authorize]
        [Route("/flashcard-sets/merge")]
        public async Task<IActionResult> MergeFlashcardSets([FromBody] MergeFlashcardSetsCommand command)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId == null)
                return Unauthorized();
            command.UserId = int.Parse(userId);
            var result = await _meidatR.Send(command);
            return Ok(result);
        }

        [HttpGet]
        [Authorize]
        [Route("/flashcard-sets")]
        public async Task<IActionResult> GetListFlashcardSets([FromQuery] int page = 1, [FromQuery] int pageSize = 10)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId == null)
                return Unauthorized();
            var queryList = new GetListFlashcardSetQuery
            {
                UserID = int.Parse(userId),
                Page = page,
                PageSize = pageSize
            };
            var result = await _meidatR.Send(queryList);
            return Ok(result);
        }

        [HttpGet]
        [Authorize]
        [Route("/flashcard-set/{flashcardSetId}")]
        public async Task<IActionResult> GetFlashcardSet(int flashcardSetId)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId == null)
                return Unauthorized();
            var queryList = new GetFlashcardSetQuery
            {
                FlashcardSetId = flashcardSetId,
                UserId = int.Parse(userId)
            };
            var result = await _meidatR.Send(queryList);
            return Ok(result);
        }

        [HttpPatch]
        [Authorize]
        [Route("/flashcard-set/{flashcardSetId}")]
        public async Task<IActionResult> UpdateFlashcardSet(int flashcardSetId, [FromBody] UpdateFlashcardSetCommand command)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId == null)
                return Unauthorized();
            command.FlashcardSetId = flashcardSetId;
            command.UserId = int.Parse(userId);
            var result = await _meidatR.Send(command);
            return Ok(result);
        }

        [HttpDelete]
        [Authorize]
        [Route("/flashcard-set/{flashcardSetId}")]
        public async Task<IActionResult> DeleteFlashcardSet(int flashcardSetId)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId == null)
                return Unauthorized();
            var command = new DeleteFlashcardSetCommand
            {
                FlashcardSetId = flashcardSetId,
                UserId = int.Parse(userId)
            };
            var result = await _meidatR.Send(command);
            return Ok(result);
        }

        [HttpGet]
        [Authorize]
        [Route("/flashcard-set/{flashcardSetId}/progress")]
        public async Task<IActionResult> GetFlashcardSetProgress(int flashcardSetId)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId == null)
                return Unauthorized();
            var query = new GetFlashcardProgressQuery
            {
                FlashcardSetId = flashcardSetId,
                UserId = int.Parse(userId),
            };
            var result = await _meidatR.Send(query);
            return Ok(result);
        }
    }
}
