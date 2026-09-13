namespace Flashcard.Application.Features.FlashcardSet.GetList
{
    public class GetListFlashcardSetResponse
    {
        public List<GetListDTO> FlashcardSets { get; set; }
        public int TotalFlashcards { get; set; }
    }
}
