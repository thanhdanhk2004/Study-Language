using System;
using System.Collections.Generic;
using System.Text;

namespace Listening.Domain.Enitites
{
    public class ListeningUsage
    {
        public int UsageId { get; set; }
        public int UserId { get; set; }
        public DateTime Date { get; set; }
        public int TotalFile { get; set; }
    }
}
