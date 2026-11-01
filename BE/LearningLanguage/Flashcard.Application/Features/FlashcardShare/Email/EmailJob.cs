namespace Flashcard.Application.Features.FlashcardShare.Email
{
    public record EmailJob(string To, string Subject, string Body);
}
