using Listening.Application.Common;
using Listening.Domain.Enitites;
using Listening.Domain.IRepositories;
using Listening.Domain.Services;
using MediatR;
using SharedKernel.Result;
using System.Security.Cryptography;

namespace Listening.Application.Features.CreateExercise
{
    public class CreateExerciseCommandHandler : IRequestHandler<CreateExerciseCommand, ResultBase<ExerciseResponse>>
    {
        // Một câu nguồn (từ Whisper hoặc từ bài cũ có cùng file) trước khi được đục lỗ.
        private sealed record SentenceSource(string Text, double Start, double End);

        private readonly IListeningRepository _repository;
        private readonly ITranscriptionService _transcription;
        private readonly IAudioStorage _audioStorage;

        public CreateExerciseCommandHandler(
            IListeningRepository repository,
            ITranscriptionService transcription,
            IAudioStorage audioStorage)
        {
            _repository = repository;
            _transcription = transcription;
            _audioStorage = audioStorage;
        }

        public async Task<ResultBase<ExerciseResponse>> Handle(CreateExerciseCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var title = request.Title?.Trim() ?? string.Empty;
                if (title.Length == 0 || title.Length > ListeningLimits.MaxTitleLength)
                    return Fail(ListeningErrors.TitleInvalid);

                var languageCode = request.LanguageCode?.Trim().ToLowerInvariant() ?? string.Empty;
                if (languageCode.Length == 0 || languageCode.Length > ListeningLimits.MaxLanguageCodeLength)
                    return Fail(ListeningErrors.LanguageInvalid);

                if (request.BlankRatio < ListeningLimits.MinBlankRatio || request.BlankRatio > ListeningLimits.MaxBlankRatio)
                    return Fail(ListeningErrors.RatioInvalid);

                if (request.DurationSeconds <= 0 || request.DurationSeconds > ListeningLimits.MaxDurationSeconds)
                    return Fail(ListeningErrors.DurationInvalid);

                // 1. Băm SHA-256 nội dung file để nhận ra file đã từng được phân tích.
                string fileHash;
                await using (var stream = request.OpenAudio())
                    fileHash = Convert.ToHexString(await SHA256.HashDataAsync(stream, cancellationToken)).ToLowerInvariant();

                // 2. Cùng file + cùng ngôn ngữ => dùng lại câu, mốc thời gian và file audio, không gọi Whisper, không tính quota.
                var existing = await _repository.GetByFileHashAsync(fileHash, cancellationToken);
                if (existing is not null && existing.LanguageCode != languageCode)
                    existing = null;

                List<SentenceSource> sources;
                string audioUrl;
                int durationSeconds;

                if (existing is not null)
                {
                    sources = existing.ListeningSentences
                        .OrderBy(s => s.OrderNo)
                        .Select(s => new SentenceSource(s.Text, s.StartTime, s.EndTime))
                        .ToList();
                    audioUrl = existing.AudioUrl;
                    durationSeconds = existing.DurationSeconds;
                }
                else
                {
                    // 3. File mới: kiểm tra quota rồi mới gọi Whisper.
                    if (await _repository.GetFileCountTodayAsync(request.UserId, cancellationToken) >= ListeningLimits.DailyFileLimit)
                        return Fail(ListeningErrors.QuotaExceeded);

                    Domain.Models.TranscriptResult transcript;
                    try
                    {
                        await using var stream = request.OpenAudio();
                        transcript = await _transcription.TranscriptAsync(stream, request.FileName, languageCode, cancellationToken);
                    }
                    catch (HttpRequestException ex) when (ex.StatusCode == System.Net.HttpStatusCode.TooManyRequests)
                    {
                        return Fail(ListeningErrors.ProviderBusy);
                    }

                    // Whisper đã được gọi (tốn quota của Groq) nên tính lượt dùng ngay, kể cả khi bước sau thất bại.
                    await _repository.AddUsageAsync(request.UserId, cancellationToken);

                    sources = transcript.segments
                        .Select(s => new SentenceSource(s.text, s.startTime, s.endTime))
                        .ToList();
                    if (sources.Count == 0)
                        return Fail(ListeningErrors.NoSpeech);

                    // Lưu file sau khi có transcript để Whisper lỗi thì không để lại file mồ côi.
                    await using (var stream = request.OpenAudio())
                        audioUrl = await _audioStorage.StringAsync(stream, request.FileName, cancellationToken);

                    var lastEnd = (int)Math.Ceiling(sources.Max(s => s.End));
                    durationSeconds = lastEnd > 0 ? lastEnd : request.DurationSeconds;
                }

                // 4. Đục lỗ theo tỉ lệ người dùng chọn (luôn sinh lại, kể cả khi dùng lại transcript của bài cũ).
                var exercise = new ListeningExercise
                {
                    UserId = request.UserId,
                    Title = title,
                    LanguageCode = languageCode,
                    FileHash = fileHash,
                    DurationSeconds = durationSeconds,
                    BlankRatio = request.BlankRatio,
                    AudioUrl = audioUrl,
                    ListeningSentences = sources
                        .Select((source, index) => BuildSentence(source, index + 1, request.BlankRatio, request.PreferContentWords, languageCode))
                        .ToList(),
                    ListeningAttempts = new List<ListeningAttempt>()
                };

                await _repository.CreateAsync(exercise, cancellationToken);
                return ResultBase<ExerciseResponse>.Success(exercise.ToResponse());
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                return Fail(new Error("CreateExerciseCommandHandler.Handle", ex.Message));
            }
        }

        private static ListeningSentence BuildSentence(SentenceSource source, int orderNo, int ratio, bool preferContentWords, string languageCode)
        {
            var tokens = ClozeGenerator.Tokenize(source.Text, languageCode);
            // seed = số thứ tự câu để các câu có độ dài giống nhau không bị đục cùng một kiểu.
            var indexes = ClozeGenerator.PickBlankIndexes(
                source.Text, ratio, orderNo, preferContentWords, languageCode: languageCode);

            return new ListeningSentence
            {
                Text = source.Text,
                OrderNo = orderNo,
                StartTime = source.Start,
                EndTime = source.End,
                ListeningBlanks = indexes
                    .Select(index => new ListeningBlank { WordIndex = index, Answer = tokens[index].Word })
                    .ToList()
            };
        }

        private static ResultBase<ExerciseResponse> Fail(Error error) => ResultBase<ExerciseResponse>.Failure(error);
    }
}
