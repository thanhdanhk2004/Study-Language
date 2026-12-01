using LanguageLearning.Persistence.Persistence;
using Microsoft.EntityFrameworkCore;
using Writing.Domain.IRepositories;
using Writing.Domain.Model;

namespace Writing.Infratructure.Repository
{
    public class WritingRepository : IWritingRepositories
    {
        private readonly AppDbContext _context;
        public WritingRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<SentenceResponse> GetSentence(int level, string Language)
        {
            if (string.IsNullOrWhiteSpace(Language) || level <= 0)
                return null;

            // Lấy ngẫu nhiên 1 câu theo level trong một query: EF dịch OrderBy(Guid.NewGuid()) thành ORDER BY NEWID()
            var query = _context.Writings
                .AsNoTracking()
                .Where(w => w.LevelId == level)
                .OrderBy(w => Guid.NewGuid());

            // Đề luôn là câu tiếng Việt; đáp án lấy cột theo ngôn ngữ luyện ("en"/"english", ...)
            IQueryable<SentenceResponse> sentenceQuery = Language.Trim().ToLowerInvariant() switch
            {
                "en" or "en-us" or "english" => query.Select(w => new SentenceResponse { WritingId = w.WritingId, Prompt = w.VietNamese, Sentence = w.English }),
                "ja" or "ja-jp" or "japanese" => query.Select(w => new SentenceResponse { WritingId = w.WritingId, Prompt = w.VietNamese, Sentence = w.Japanese }),
                "zh" or "zh-cn" or "chinese" => query.Select(w => new SentenceResponse { WritingId = w.WritingId, Prompt = w.VietNamese, Sentence = w.Chinese }),
                _ => null
            };

            if (sentenceQuery == null)
                return null;

            return await sentenceQuery.FirstOrDefaultAsync();
        }
    }
}
