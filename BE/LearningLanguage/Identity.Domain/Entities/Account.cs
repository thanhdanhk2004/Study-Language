namespace Identity.Domain.Entities
{
    public class Account
    {
        public Guid AccountID { get; set; }
        public string? UserName { get; set; }
        public string? HasPassword { get; set; }
        public string? UserID { get; set; }
        public List<AccountRole> AccountRoles { get; set; }
        public List<RefreshToken> RefreshTokens { get; set; }

    }
}
