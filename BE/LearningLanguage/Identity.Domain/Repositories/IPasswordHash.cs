namespace Identity.Domain.Repositories
{
    public interface IPasswordHash
    {
        string Hash(string password);
        bool VerifyPasswordHash(string password, string passwordHash);

    }
}
