using MediatR;
using SharedKernel.Result;

namespace Listening.Application.Features.SubmitAttempt
{
    public class SubmitAttemptCommand : IRequest<ResultBase<bool>>
    {
        public int UserId { get; set; }
        public int ExerciseId { get; set; }
        public int Score { get; set; }
        public int TotalBlanks { get; set; }
    }
}
