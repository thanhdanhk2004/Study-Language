namespace Identity.Domain.Entities
{
    public class RefreshToken
    {
        public Guid RefreshTokenID { get; set; }
        public string Token { get; set; }
        public DateTime Expires { get; set; }
        public Guid AccountID { get; set; }
        public Account Account { get; set; }
    }
}
