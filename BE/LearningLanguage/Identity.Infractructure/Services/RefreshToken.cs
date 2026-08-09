using Identity.Domain.Repositories;
using System.Security.Cryptography;
using Convert = System.Convert;


namespace Identity.Infractructure.Services
{
    public class RefreshToken : IRefreshToken
    {
        public string GenerateRefeshToken()
        {
            var randomNumber = new byte[64];
            using var rng = RandomNumberGenerator.Create();
            rng.GetBytes(randomNumber);
            return Convert.ToBase64String(randomNumber);
        }
    }
}
