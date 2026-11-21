namespace Listening.Domain.Models
{
    // Dòng tóm tắt một bài nghe cho màn "lịch sử": không chứa câu/lỗ nên truy vấn nhẹ.
    public class ExerciseSummary
    {
        public int ExerciseId { get; set; }
        public string Title { get; set; } = string.Empty;
        public string LanguageCode { get; set; } = string.Empty;
        public int DurationSeconds { get; set; }
        public int BlankRatio { get; set; }
        public DateTime CreatedAt { get; set; }
        public int SentenceCount { get; set; }
        public int AttemptCount { get; set; }
        // null khi người dùng chưa làm bài lần nào.
        public int? LastScore { get; set; }
        public int? LastTotalBlanks { get; set; }
    }
}
