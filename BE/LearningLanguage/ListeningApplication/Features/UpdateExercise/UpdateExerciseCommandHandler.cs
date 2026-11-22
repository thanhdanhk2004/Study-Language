using Listening.Application.Common;
using Listening.Domain.IRepositories;
using Listening.Domain.Models;
using MediatR;
using SharedKernel.Result;

namespace Listening.Application.Features.UpdateExercise
{
    public class UpdateExerciseCommandHandler : IRequestHandler<UpdateExerciseCommand, ResultBase<bool>>
    {
        private readonly IListeningRepository _repository;

        public UpdateExerciseCommandHandler(IListeningRepository repository)
        {
            _repository = repository;
        }

        public async Task<ResultBase<bool>> Handle(UpdateExerciseCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var exercise = await _repository.GetByIdAsync(request.ExerciseId, cancellationToken);
                if (exercise is null || exercise.UserId != request.UserId)
                    return Fail(ListeningErrors.NotFound);

                var title = request.Title?.Trim() ?? string.Empty;
                if (title.Length == 0 || title.Length > ListeningLimits.MaxTitleLength)
                    return Fail(ListeningErrors.TitleInvalid);

                var ownedSentenceIds = exercise.ListeningSentences.Select(s => s.SentenceId).ToHashSet();
                var seenSentenceIds = new HashSet<int>();
                var updates = new List<SentenceUpdate>();

                foreach (var item in request.Sentences)
                {
                    // Câu phải thuộc bài này, không trùng lặp trong request và không được rỗng.
                    var text = item.Text?.Trim() ?? string.Empty;
                    if (!ownedSentenceIds.Contains(item.Id) || !seenSentenceIds.Add(item.Id) || text.Length == 0)
                        return Fail(ListeningErrors.SentenceInvalid);

                    // Tokenize lại theo chữ MỚI của câu: chỉ số lỗ và đáp án luôn khớp với đúng chữ được lưu.
                    var tokens = ClozeGenerator.Tokenize(text, exercise.LanguageCode);
                    var indexes = item.BlankIndexes.Distinct().OrderBy(i => i).ToList();
                    if (indexes.Any(i => i < 0 || i >= tokens.Count || tokens[i].Word.Length == 0))
                        return Fail(ListeningErrors.BlankInvalid);

                    updates.Add(new SentenceUpdate(
                        item.Id,
                        text,
                        indexes.Select(i => new BlankUpdate(i, tokens[i].Word)).ToList()));
                }

                await _repository.ReplaceContentAsync(exercise.ExerciseId, title, updates, cancellationToken);
                return ResultBase<bool>.Success(true);
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                return Fail(new Error("UpdateExerciseCommandHandler.Handle", ex.Message));
            }
        }

        private static ResultBase<bool> Fail(Error error) => ResultBase<bool>.Failure(error);
    }
}
