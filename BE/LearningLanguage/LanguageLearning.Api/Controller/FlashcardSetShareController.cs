using Flashcard.Application.Features.FlashcardSet.GetShared;
using Flashcard.Application.Features.FlashcardShare.CreateShare;
using Flashcard.Application.Features.FlashcardShare.GetPermissions;
using Flashcard.Application.Features.FlashcardShare.NewFolder;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace LanguageLearning.Api.Controller
{
    [Route("api/[controller]")]
    [ApiController]
    public class FlashcardSetShareController : ControllerBase
    {
        private readonly IMediator _mediator;
        public FlashcardSetShareController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpGet]
        [Authorize]
        [Route("/flashcard-set-share/{flashcardSetId}")]
        public async Task<IActionResult> CheckEmails([FromQuery] FlashcardShareCheckMailCommand request)
        {
            var userID = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userID == null)
                return Unauthorized();
            var result = await _mediator.Send(request);
            return Ok(result);
        }

        [HttpPost]
        [Authorize]
        [Route("/flashcard-set-share/{flashcardSetId}")]
        public async Task<IActionResult> ShareFlashcardSet([FromBody] FlashcardShareCreateCommand request)
        {
            var userID = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userID == null)
                return Unauthorized();
            request.UserId = int.Parse(userID);
            var result = await _mediator.Send(request);
            return Ok(result);
        }

        [HttpGet]
        [Authorize]
        [Route("/flashcard-sets/shared")]
        public async Task<IActionResult> GetSharedFlashcardSets([FromQuery] int page = 1, [FromQuery] int pageSize = 10)
        {
            var userID = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userID == null)
                return Unauthorized();
            var result = await _mediator.Send(new GetSharedFlashcardSetQuery
            {
                UserID = int.Parse(userID),
                Page = page,
                PageSize = pageSize
            });
            return Ok(result);
        }

        [HttpGet]
        [Authorize]
        [Route("/share-permissions")]
        public async Task<IActionResult> GetSharePermissions()
        {
            var userID = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userID == null)
                return Unauthorized();
            var result = await _mediator.Send(new GetSharePermissionsQuery());
            return Ok(result);
        }
    }
}
