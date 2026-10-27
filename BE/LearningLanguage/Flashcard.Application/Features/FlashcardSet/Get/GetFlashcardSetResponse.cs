namespace Flashcard.Application.Features.FlashcardSet.Get
{
    public class GetFlashcardSetResponse
    {
        public int FlashcardSetId { get; set; }
        public string FlashcardSetName { get; set; }
        public string FlashcardSetDescription { get; set; }
        public string FlashcardStatus { get; set; }
        public int LanguageId { get; set; }
        // Owner, Editor or Viewer, so the FE can hide edit/share actions for shared users.
        public string AccessLevel { get; set; }
    }
}
