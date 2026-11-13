using Listening.Domain.Models;
using System;
using System.Collections.Generic;
using System.Text;

namespace Listening.Domain.IRepositories
{
    public interface ITranscriptionService
    {
        Task<TranscriptResult> TranscriptAsync(Stream audio, string fileName, string languageCode, CancellationToken cancellationToken = default);
    }
}
