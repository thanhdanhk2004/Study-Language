namespace Flashcard.Domain.Models
{
    /// <summary>
    /// Ids of the rows seeded in the SharePermission table (see InitialCreate migration).
    /// </summary>
    public static class SharePermissionIds
    {
        public const int Viewer = 1;
        public const int Writer = 2;
        public const int Admin = 3;
    }
}
