using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using Writing.Application.Features.GetSentence;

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
    }
}
