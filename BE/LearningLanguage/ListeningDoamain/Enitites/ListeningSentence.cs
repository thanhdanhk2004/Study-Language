using System;
using System.Collections.Generic;
using System.Text;

namespace Listening.Domain.Enitites
{
    //Tung cau trong bai tap nghe
    public class ListeningSentence
    {
        public int SentenceId { get; set; }
        public string Text { get; set; }
        public int OrderNo { get; set; }
        public double StartTime { get; set; }
        public double EndTime { get; set; }
        public int ExerciseId { get; set; }
        public ListeningExercise ListeningExercise { get; set; }
        public List<ListeningBlank> ListeningBlanks { get; set; }
    }
}
