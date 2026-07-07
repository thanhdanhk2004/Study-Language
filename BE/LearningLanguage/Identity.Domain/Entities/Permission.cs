namespace Identity.Domain.Entities
{
    public class Permission
    {
        public int PermissionID { get; set; }
        public string Name { get; set; }
        public List<PermissionRole> PermissionRoles { get; set; }
    }
}
