using Listening.Domain.Enitites;
using Listening.Domain.Models;
using System;
using System.Collections.Generic;
using System.Text;

namespace Listening.Domain.IRepositories
{
    public interface IListeningRepository
    {
        Task<ListeningExercise> GetByIdAsync(int exerciseId, CancellationToken cancellationToken = default);
        Task<ListeningExercise> GetByFileHashAsync(string fileHash, CancellationToken cancellationToken = default);
        Task<List<ExerciseSummary>> GetByUserAsync(int userId, int take, CancellationToken ct = default);
        Task<int> CreateAsync(ListeningExercise exercise, CancellationToken cancellationToken = default);
        Task ReplaceContentAsync(int exerciseId, string title, IReadOnlyList<SentenceUpdate> sentences, CancellationToken ct = default);

        Task<int> GetFileCountTodayAsync(int userId, CancellationToken ct = default);
        Task AddUsageAsync(int userId, CancellationToken ct = default);

        Task AddAttemptAsync(ListeningAttempt attempt, CancellationToken ct = default);
    }
}
