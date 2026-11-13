using System;
using System.Collections.Generic;
using System.Text;

namespace Listening.Domain.Enitites
{
    //Luot lam bai tap nghe cua nguoi dung
    public class ListeningAttempt
    {
        public int AttemptId { get; set; }
        public int UserId { get; set; }
        public int Score { get; set; }
        public int TotalBlanks { get; set; }
        public DateTime AttemptedFinishAt { get; set; }
        public int ExerciseId { get; set; }
        public ListeningExercise ListeningExercise { get; set; }
    }
}
