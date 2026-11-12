using System;
using System.Collections.Generic;
using System.Text;

namespace Listening.Domain.Enitites
{
    //Cac lo can dien trong bai tap nghe
    public class ListeningBlank
    {
        public int BlankId { get; set; }
        public int WordIndex { get; set; }
        public string Answer { get; set; }
        public int SentenceId { get; set; }
        public ListeningSentence ListeningSentence { get; set; }
    }
}
