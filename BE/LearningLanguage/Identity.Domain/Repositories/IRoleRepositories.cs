using Identity.Domain.Entities;

namespace Identity.Domain.Repositories
{
    public interface IRoleRepositories
    {
        Task AddAsync(Role role);
        Task AddRolePermissionAsync(PermissionRole rolePermission);
        Task<string> getRoleName(int accountId);
    }
}
