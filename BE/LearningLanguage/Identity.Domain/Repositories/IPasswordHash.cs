namespace Identity.Domain.Repositories
{
    public interface IPasswordHash
    {
        string Hash(string password);
        Task<bool> VerifyPasswordHashAsync(string password);

    }
}
