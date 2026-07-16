using Identity.Domain.Entities;
using Identity.Domain.Repositories;
using LanguageLearning.Persistence.Persistence;
using System;
using System.Collections.Generic;
using System.Text;

namespace Identity.Infractructure.Repositories
{
    public class PermissionRepositories : IPermissionRepositories
    {
        private readonly AppDbContext _context;
        public PermissionRepositories(AppDbContext context)
        {
            _context = context;
        }
        public async Task AddAsync(Permission permission)
        {
            _context.Permissions.Add(permission);
            await _context.SaveChangesAsync();
        }
    }
}
