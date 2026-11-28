using Writing.Domain.Model;

namespace Writing.Domain.IRepositories
{
    public interface IWritingRepositories
    {
        Task<SentenceResponse> GetSentence(int level, string Language);
    }
}
