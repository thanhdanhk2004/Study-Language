namespace Identity.Domain.Entities
{
    public class Role
    {
        public int Id { get; set; }
        public string? Name { get; set; }
        public List<AccountRole> AccountRoles { get; set; }
        public List<PermissionRole> PermissionRoles { get; set; }
    }
}
