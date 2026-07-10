namespace Identity.Domain.Entities
{
    public class AccountRole
    {
        public Guid AccountID { get; set; }
        public int RoleID { get; set; }
        public Role Role { get; set; }
        public Account Account { get; set; }
    }
}
