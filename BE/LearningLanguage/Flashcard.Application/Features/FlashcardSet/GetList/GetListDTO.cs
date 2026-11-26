namespace Flashcard.Application.Features.FlashcardSet.GetList
{
    public class GetListDTO
    {
        public int FlashcardSetId { get; set; }
        public string FlashcardSetName { get; set; }
        public string FlashcardSetDescription { get; set; }
        public string FlashcardSetStatus { get; set; }
        public int CardsCount { get; set; }
    }
}
