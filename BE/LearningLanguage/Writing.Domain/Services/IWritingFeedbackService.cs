using System;
using System.Collections.Generic;
using System.Text;
using Writing.Domain.Model;

namespace Writing.Domain.Services
{
    public interface IWritingFeedbackService
    {
        Task<AiGrade> Grade(string topic, string text, string language, string unilanguage, int level, CancellationToken token);
    }
}
