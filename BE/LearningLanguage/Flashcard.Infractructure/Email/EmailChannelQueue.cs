using Flashcard.Application.Common.Email;
using System.Threading.Channels;

namespace Flashcard.Infractructure.Email
{
    public class EmailChannelQueue : IEmailQueue
    {
        private readonly Channel<EmailJob> _channel = Channel.CreateUnbounded<EmailJob>(
            new UnboundedChannelOptions { SingleReader = true, SingleWriter = false });

        public ChannelReader<EmailJob> Reader => _channel.Reader;

        public ValueTask EnqueueAsync(EmailJob job, CancellationToken cancellationToken = default)
            => _channel.Writer.WriteAsync(job, cancellationToken);
    }
}
