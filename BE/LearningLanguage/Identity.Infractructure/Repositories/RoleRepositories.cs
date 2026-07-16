using System;
using System.Collections.Generic;
using System.Text;
using Identity.Domain.Entities;
using Identity.Domain.Repositories;
using LanguageLearning.Persistence.Persistence;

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
    }
}
