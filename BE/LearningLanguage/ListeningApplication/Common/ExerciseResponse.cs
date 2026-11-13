using Listening.Domain.Enitites;

namespace Listening.Application.Common
{
    // Hình dạng JSON khớp với type ListeningExercise / ListeningSentence ở FE (lib/listening/service.ts).
    public class ExerciseResponse
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string LanguageCode { get; set; } = string.Empty;
        public string AudioUrl { get; set; } = string.Empty;
        public int DurationSec { get; set; }
        public int BlankRatio { get; set; }
        public List<SentenceResponse> Sentences { get; set; } = new();
    }

    public class SentenceResponse
    {
        public int Id { get; set; }
        public int Order { get; set; }
        public string Text { get; set; } = string.Empty;
        public double StartSec { get; set; }
        public double EndSec { get; set; }
        /// <summary>Chỉ số từ (theo ClozeGenerator.Tokenize) mà người học phải điền. Không trả đáp án.</summary>
        public List<int> BlankIndexes { get; set; } = new();
    }

    public static class ExerciseMapping
    {
        public static ExerciseResponse ToResponse(this ListeningExercise exercise) => new()
        {
            Id = exercise.ExerciseId,
            Title = exercise.Title,
            LanguageCode = exercise.LanguageCode,
            AudioUrl = exercise.AudioUrl,
            DurationSec = exercise.DurationSeconds,
            BlankRatio = exercise.BlankRatio,
            Sentences = exercise.ListeningSentences
                .OrderBy(s => s.OrderNo)
                .Select(s => new SentenceResponse
                {
                    Id = s.SentenceId,
                    Order = s.OrderNo,
                    Text = s.Text,
                    StartSec = s.StartTime,
                    EndSec = s.EndTime,
                    BlankIndexes = s.ListeningBlanks.Select(b => b.WordIndex).OrderBy(i => i).ToList()
                })
                .ToList()
        };
    }
}
