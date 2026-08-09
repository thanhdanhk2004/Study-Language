namespace Identity.Domain.Repositories
{
    public interface IRefreshToken
    {
        public string GenerateRefeshToken();
    }
}
