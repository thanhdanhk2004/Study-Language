using System;
using System.Collections.Generic;
using System.Text;

namespace Listening.Domain.Services
{
    public interface IAudioStorage
    {
        Task<string> StringAsync(Stream audio, string fileName, CancellationToken cancellationToken = default);
    }
}
