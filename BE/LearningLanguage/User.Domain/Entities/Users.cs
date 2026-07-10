namespace User.Domain.Entities
{
    public class Users
    {
        public Guid UserId { get; set; }
        public string? FirstName { get; set; }
        public string? LastName { get; set; }
        public string? Email { get; set; }
        public string? Phone { get; set; }
        public string? Avatar { get; set; }
        public string? Sex
        {
            get; set;
        }
    }
}
