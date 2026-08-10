using Identity.Domain.Entities;
using Identity.Domain.Repositories;
using LanguageLearning.Persistence.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Identity.Infractructure.Repositories
{
    public class RoleRepositories : IRoleRepositories
    {
        private readonly AppDbContext _context;
        public RoleRepositories(AppDbContext context)
        {
            _context = context;
        }

        public async Task AddAsync(Role role)
        {
            _context.Roles.Add(role);
            await _context.SaveChangesAsync();
        }

        public async Task AddRolePermissionAsync(PermissionRole rolePermission)
        {
            _context.PermissionRoles.Add(rolePermission);
            await _context.SaveChangesAsync();
        }

        public async Task<string> getRoleName(int accountId)
        {
            return await _context.AccountRoles
                .Where(ar => ar.AccountID == accountId)
                .Join(_context.Roles, ar => ar.RoleID, r => r.Id, (ar, r) => r.Name)
                .FirstOrDefaultAsync() ?? string.Empty;
        }
    }
}
