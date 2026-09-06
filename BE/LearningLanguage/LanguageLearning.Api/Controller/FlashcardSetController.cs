using Flashcard.Application.Features.FlashcardSet.Create;
using Flashcard.Application.Features.FlashcardSet.GetList;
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

        [HttpGet]
        public async Task<IActionResult> GetFlashcardSets()
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId == null)
                return Unauthorized();
            var queryList = new GetListFlashcardSetQuery
            {
                UserID = int.Parse(userId)
            };
            var result = await _meidatR.Send(queryList);
            return Ok(result);
        }


    }
}
