namespace Flashcard.Application.Features.FlashcardShare.Email
{
    public interface IEmailQueue
    {
        ValueTask EnqueueAsync(EmailJob job, CancellationToken cancellationToken = default);
    }
}
