using Listening.Application.Common;
using Listening.Domain.Enitites;
using Listening.Domain.IRepositories;
using MediatR;
using SharedKernel.Result;

namespace Listening.Application.Features.SubmitAttempt
{
    public class SubmitAttemptCommandHandler : IRequestHandler<SubmitAttemptCommand, ResultBase<bool>>
    {
        private readonly IListeningRepository _repository;

        public SubmitAttemptCommandHandler(IListeningRepository repository)
        {
            _repository = repository;
        }

        public async Task<ResultBase<bool>> Handle(SubmitAttemptCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var exercise = await _repository.GetByIdAsync(request.ExerciseId, cancellationToken);
                if (exercise is null || exercise.UserId != request.UserId)
                    return ResultBase<bool>.Failure(ListeningErrors.NotFound);

                // Điểm do FE tự chấm nên chỉ kiểm tra được tính hợp lý: tổng lỗ phải đúng bằng số lỗ thật của bài.
                var actualBlanks = exercise.ListeningSentences.Sum(s => s.ListeningBlanks.Count);
                if (request.TotalBlanks != actualBlanks || request.Score < 0 || request.Score > request.TotalBlanks)
                    return ResultBase<bool>.Failure(ListeningErrors.ScoreInvalid);

                await _repository.AddAttemptAsync(new ListeningAttempt
                {
                    UserId = request.UserId,
                    ExerciseId = exercise.ExerciseId,
                    Score = request.Score,
                    TotalBlanks = request.TotalBlanks
                }, cancellationToken);

                return ResultBase<bool>.Success(true);
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                return ResultBase<bool>.Failure(new Error("SubmitAttemptCommandHandler.Handle", ex.Message));
            }
        }
    }
}
