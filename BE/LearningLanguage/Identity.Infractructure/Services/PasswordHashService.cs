using Identity.Domain.Repositories;
using System;
using System.Collections.Generic;
using System.Text;
using Isopoh.Cryptography.Argon2;

namespace Identity.Infractructure.Services
{
    public class PasswordHashService : IPasswordHash
    {
        public string Hash(string password)
        {
            return Argon2.Hash(password);
        }

        public bool VerifyPasswordHash(string password, string passwordHash)
        {
            return Argon2.Hash(password) == passwordHash;
        }
    }
}
