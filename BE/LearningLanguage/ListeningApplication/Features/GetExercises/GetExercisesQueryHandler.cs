using Listening.Domain.IRepositories;
using MediatR;
using SharedKernel.Result;

namespace Listening.Application.Features.GetExercises
{
    public class GetExercisesQueryHandler : IRequestHandler<GetExercisesQuery, ResultBase<List<ExerciseSummaryResponse>>>
    {
        // Chưa phân trang: chỉ trả các bài mới nhất.
        private const int MaxItems = 50;

        private readonly IListeningRepository _repository;

        public GetExercisesQueryHandler(IListeningRepository repository)
        {
            _repository = repository;
        }

        public async Task<ResultBase<List<ExerciseSummaryResponse>>> Handle(GetExercisesQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var items = await _repository.GetByUserAsync(request.UserId, MaxItems, cancellationToken);
                var response = items.Select(item => new ExerciseSummaryResponse
                {
                    Id = item.ExerciseId,
                    Title = item.Title,
                    LanguageCode = item.LanguageCode,
                    DurationSec = item.DurationSeconds,
                    BlankRatio = item.BlankRatio,
                    CreatedAt = item.CreatedAt,
                    SentenceCount = item.SentenceCount,
                    AttemptCount = item.AttemptCount,
                    LastScore = item.LastScore,
                    LastTotalBlanks = item.LastTotalBlanks
                }).ToList();

                return ResultBase<List<ExerciseSummaryResponse>>.Success(response);
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                return ResultBase<List<ExerciseSummaryResponse>>.Failure(new Error("GetExercisesQueryHandler.Handle", ex.Message));
            }
        }
    }
}
