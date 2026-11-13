namespace Listening.Application.Common
{
    public static class ListeningLimits
    {
        /// <summary>Số file được phân tích bằng Whisper mỗi người mỗi ngày (file trùng đã có transcript thì không tính).</summary>
        public const int DailyFileLimit = 5;
        public const int MaxDurationSeconds = 300;
        public const int MinBlankRatio = 10;
        public const int MaxBlankRatio = 90;
        public const int MaxTitleLength = 100;
        public const int MaxLanguageCodeLength = 10;
    }
}
