using MediatR;
using SharedKernel.Result;

namespace Listening.Application.Features.GetExercises
{
    public class GetExercisesQuery : IRequest<ResultBase<List<ExerciseSummaryResponse>>>
    {
        public int UserId { get; set; }
    }

    // Hình dạng JSON khớp với type ListeningHistoryItem ở FE (lib/listening/service.ts).
    public class ExerciseSummaryResponse
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string LanguageCode { get; set; } = string.Empty;
        public int DurationSec { get; set; }
        public int BlankRatio { get; set; }
        public DateTime CreatedAt { get; set; }
        public int SentenceCount { get; set; }
        public int AttemptCount { get; set; }
        public int? LastScore { get; set; }
        public int? LastTotalBlanks { get; set; }
    }
}
