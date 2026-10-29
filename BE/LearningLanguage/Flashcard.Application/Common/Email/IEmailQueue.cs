namespace Flashcard.Application.Common.Email
{
    public interface IEmailQueue
    {
        ValueTask EnqueueAsync(EmailJob job, CancellationToken cancellationToken = default);
    }
}
