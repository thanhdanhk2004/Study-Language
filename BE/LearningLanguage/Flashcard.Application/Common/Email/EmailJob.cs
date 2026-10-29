namespace Flashcard.Application.Common.Email
{
    public record EmailJob(string Recipient, string Subject, string Body);
}
