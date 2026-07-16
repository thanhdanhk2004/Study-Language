using Identity.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace Identity.Domain.Repositories
{
    public interface IPermissionRepositories
    {
        Task AddAsync(Permission permission);
    }
}
