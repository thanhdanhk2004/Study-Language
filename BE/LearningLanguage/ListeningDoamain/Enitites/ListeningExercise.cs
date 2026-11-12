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
        public int LanguageId { get; set; }
        public string FileHash { get; set; }
        public int DurationSeconds { get; set; }
        public string BlankRatio { get; set; }
        public DateTime CreatedAt { get; set; }
        public List<ListeningSentence> ListeningSentences { get; set; }
        public List<ListeningAttempt> ListeningAttempts { get; set; }
    }
}
