namespace Flashcard.Application.Features.FlashcardSet.Get
{
    public class GetFlashcardSetResponse
    {
        public int FlashcardSetId { get; set; }
        public string FlashcardSetName { get; set; }
        public string FlashcardSetDescription { get; set; }
        public string FlashcardStatus { get; set; }
        public int LanguageId { get; set; }
    }
}
