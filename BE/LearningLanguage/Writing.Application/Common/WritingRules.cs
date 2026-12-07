using SharedKernel.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace Writing.Application.Common
{
    public static class WritingRules
    {
        public const int MaxDailySubmissions = 2;
        public const int HistoryLimit = 50;

        public static DateOnly Today()
        {
            return DateOnly.FromDateTime(DateTime.UtcNow.AddHours(7));
        }
        public static bool isLanguageSupported(string language)
        {
            return language == "en" || language == "ja" || language == "zh";
        }

        public static bool isValidateLength(string text, string language, int level)
        {
            if (language == "en")
            {
                var words = text.Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries).Length;
                var (min, max) = level switch { 1 => (20, 60), 2 => (50, 100), _ => (80, 150) };
                return words >= min && words <= max;
            }
            // Nhật, Trung không có dấu cách nên đếm ký tự
            var chars = text.Count(c => !char.IsWhiteSpace(c));
            var (minC, maxC) = level switch { 1 => (30, 100), 2 => (80, 200), _ => (150, 300) };
            return chars >= minC && chars <= maxC;
        }
    }
}
