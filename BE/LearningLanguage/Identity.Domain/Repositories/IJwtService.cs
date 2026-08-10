namespace Identity.Domain.Repositories
{
    public interface IJwtService
    {
        string generateAccessToken(int userId, string role);
    }
}
