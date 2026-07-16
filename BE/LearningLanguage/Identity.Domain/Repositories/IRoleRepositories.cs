using Identity.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace Identity.Domain.Repositories
{
    public interface IRoleRepositories
    {
        Task AddAsync(Role role);
        Task AddRolePermissionAsync(PermissionRole rolePermission);
    }
}
