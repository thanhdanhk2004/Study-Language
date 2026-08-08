namespace Identity.Domain.Entities
{
    public class AccountRole
    {
        public int AccountID { get; set; }
        public int RoleID { get; set; }
        public Role Role { get; set; }
        public Account Account { get; set; }
    }
}
