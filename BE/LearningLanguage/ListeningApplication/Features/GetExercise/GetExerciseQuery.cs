using Listening.Application.Common;
using MediatR;
using SharedKernel.Result;

namespace Listening.Application.Features.GetExercise
{
    public class GetExerciseQuery : IRequest<ResultBase<ExerciseResponse>>
    {
        public int UserId { get; set; }
        public int ExerciseId { get; set; }
    }
}
