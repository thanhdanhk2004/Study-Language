using SharedKernel.Result;

namespace Listening.Application.Common
{
    // Mỗi lỗi có Code cố định để controller ánh xạ sang mã HTTP (NotFound -> 404, QuotaExceeded -> 429, ...).
    public static class ListeningErrors
    {
        public static readonly Error NotFound = new("Listening.NotFound", "Listening exercise was not found.");
        public static readonly Error QuotaExceeded = new("Listening.QuotaExceeded", "Daily analysis limit reached. Try again tomorrow.");
        public static readonly Error ProviderBusy = new("Listening.ProviderBusy", "The transcription service is busy. Try again in a few minutes.");
        public static readonly Error NoSpeech = new("Listening.NoSpeech", "No speech was detected in this audio.");

        public static readonly Error TitleInvalid = new("Listening.Validation.Title", $"Title is required (max {ListeningLimits.MaxTitleLength} characters).");
        public static readonly Error LanguageInvalid = new("Listening.Validation.Language", "Language code is invalid.");
        public static readonly Error RatioInvalid = new("Listening.Validation.Ratio", $"Blank ratio must be between {ListeningLimits.MinBlankRatio} and {ListeningLimits.MaxBlankRatio}.");
        public static readonly Error DurationInvalid = new("Listening.Validation.Duration", $"Audio must be between 1 second and {ListeningLimits.MaxDurationSeconds / 60} minutes.");
        public static readonly Error SentenceInvalid = new("Listening.Validation.Sentence", "A sentence is empty, unknown or duplicated.");
        public static readonly Error BlankInvalid = new("Listening.Validation.Blank", "A blank points to a word that does not exist.");
        public static readonly Error ScoreInvalid = new("Listening.Validation.Score", "Score does not match the exercise.");
    }
}
