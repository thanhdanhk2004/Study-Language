using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using Writing.Application.Features.GetSentence;

namespace LanguageLearning.Api.Controller
{

    [Route("dashboard")]
    [ApiController]
    public class WritingController : ControllerBase
    {
        private readonly IMediator _mediator;
        public WritingController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpGet]
        [Authorize]
        public async Task<IActionResult> GetSentence([FromBody] GetSentenceQuery query)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId == null)
                return Unauthorized();
            var result = await _mediator.Send(query);
            return Ok(result);
        }
    }
}
