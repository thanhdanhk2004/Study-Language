using Flashcard.Application.Features.FlashcardShare.Email;
using System.Threading.Channels;

namespace Flashcard.Infractructure.Email
{
    public class EmailChanelQueue : IEmailQueue
    {
        private readonly Channel<EmailJob> _channel = Channel.CreateUnbounded<EmailJob>();
        public ChannelReader<EmailJob> Reader => _channel.Reader;

        public ValueTask EnqueueAsync(EmailJob job, CancellationToken cancellationToken = default)
        {
            return _channel.Writer.WriteAsync(job, cancellationToken);
        }
    }
}
