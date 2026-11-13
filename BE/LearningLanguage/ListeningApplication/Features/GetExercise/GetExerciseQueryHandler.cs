using Listening.Application.Common;
using Listening.Domain.IRepositories;
using MediatR;
using SharedKernel.Result;

namespace Listening.Application.Features.GetExercise
{
    public class GetExerciseQueryHandler : IRequestHandler<GetExerciseQuery, ResultBase<ExerciseResponse>>
    {
        private readonly IListeningRepository _repository;

        public GetExerciseQueryHandler(IListeningRepository repository)
        {
            _repository = repository;
        }

        public async Task<ResultBase<ExerciseResponse>> Handle(GetExerciseQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var exercise = await _repository.GetByIdAsync(request.ExerciseId, cancellationToken);
                // Bài của người khác cũng trả NotFound để không lộ việc bài đó có tồn tại.
                if (exercise is null || exercise.UserId != request.UserId)
                    return ResultBase<ExerciseResponse>.Failure(ListeningErrors.NotFound);

                return ResultBase<ExerciseResponse>.Success(exercise.ToResponse());
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                return ResultBase<ExerciseResponse>.Failure(new Error("GetExerciseQueryHandler.Handle", ex.Message));
            }
        }
    }
}
