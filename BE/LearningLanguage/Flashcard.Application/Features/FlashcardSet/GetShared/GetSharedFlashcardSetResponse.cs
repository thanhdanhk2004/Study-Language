namespace Flashcard.Application.Features.FlashcardSet.GetShared
{
    public class GetSharedFlashcardSetResponse
    {
        public List<GetSharedFlashcardSetDTO> FlashcardSets { get; set; } = new();
        public int TotalItem { get; set; }
    }

    public class GetSharedFlashcardSetDTO
    {
        public int ShareId { get; set; }
        public int FlashcardSetId { get; set; }
        public string FlashcardSetName { get; set; } = string.Empty;
        public string? FlashcardSetDescription { get; set; }
        public string? OwnerName { get; set; }
        public int PermissionId { get; set; }
        public string PermissionName { get; set; } = string.Empty;
        public string? Message { get; set; }
        public DateTime SharedAt { get; set; }
        public int TotalCards { get; set; }
        public int LearnedCards { get; set; }
    }
}
