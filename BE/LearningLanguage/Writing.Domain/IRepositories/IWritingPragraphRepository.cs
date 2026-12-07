using System;
using System.Collections.Generic;
using System.Text;
using Writing.Domain.Entities;
using Writing.Domain.Model;

namespace Writing.Domain.IRepositories
{
    public interface IWritingPragraphRepository
    {
        Task<WritingTopic> GetRandomTopic(int userId, int level, string language, CancellationToken token);
        Task<WritingTopic?> GetTopic(int topicId, CancellationToken ct);
        Task<int> GetUsedCount(int userId, DateOnly date, CancellationToken ct);
        Task<bool> TryReserve(int userId, DateOnly date, int limit, CancellationToken ct);
        Task Refund(int userId, DateOnly date);
        Task AddSubmission(WritingSubmission submission, CancellationToken ct);
        Task<List<ParagraphItemHistory>> GetSubmissionHistory(int userId, int take, CancellationToken ct);
        Task<WritingSubmission?> GetSubmissionDetail(int submissionId, int userId, CancellationToken ct);
    }
}
