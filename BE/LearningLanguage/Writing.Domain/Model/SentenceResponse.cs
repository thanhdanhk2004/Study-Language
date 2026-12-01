namespace Writing.Domain.Model
{
    public class SentenceResponse
    {
        public int WritingId { get; set; }
        /// <summary>Câu tiếng Việt, dùng làm đề bài.</summary>
        public string Prompt { get; set; }
        /// <summary>Câu ở ngôn ngữ đang luyện, dùng làm đáp án.</summary>
        public string Sentence { get; set; }
    }
}
