using System;
using System.Collections.Generic;
using System.Text;

namespace Listening.Domain.Enitites
{
    //Bai tap nghe
    public class ListeningExercise
    {
        public int ExerciseId { get; set; }
        public int UserId { get; set; }
        public string Title { get; set; }
        // Mã ngôn ngữ của audio, vd "en", "fr" (bảng Languages chỉ có Id + Name, không có mã nên không dùng LanguageId).
        public string LanguageCode { get; set; }
        public string FileHash { get; set; }
        public int DurationSeconds { get; set; }
        public int BlankRatio { get; set; }
        public DateTime CreatedAt { get; set; }
        public string AudioUrl { get; set; }
        public List<ListeningSentence> ListeningSentences { get; set; }
        public List<ListeningAttempt> ListeningAttempts { get; set; }
    }
}
