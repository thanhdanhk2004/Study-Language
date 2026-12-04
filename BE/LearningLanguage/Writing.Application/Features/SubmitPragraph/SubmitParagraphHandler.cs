using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Text;
using System.Text.Json;
using Writing.Application.Common;
using Writing.Domain.Entities;
using Writing.Domain.IRepositories;
using Writing.Domain.Model;
using Writing.Domain.Services;

namespace Writing.Application.Features.SubmitPragraph
{
    public class SubmitParagraphHandler : IRequestHandler<SubmitParagraphCommand, ResultBase<SubmitParagraphResponse>>
    {
        private readonly IWritingPragraphRepository _repository;
        private readonly IWritingFeedbackService _feedbackService;
        private static readonly string[] Categories = ["grammar", "vocabulary", "spelling", "style"];

        public SubmitParagraphHandler(IWritingPragraphRepository repository, IWritingFeedbackService feedbackService)
        {
            _repository = repository;
            _feedbackService = feedbackService;
        }

        public async Task<ResultBase<SubmitParagraphResponse>> Handle(SubmitParagraphCommand request, CancellationToken cancellationToken)
        {
            var text = request.Text?.Trim() ?? "";
            if(!WritingRules.isLanguageSupported(request.Language))
                return ResultBase<SubmitParagraphResponse>.Failure(new Error("unsupported_language", "Ngôn ngữ không được hỗ trợ"));

            var topic = await _repository.GetTopic(request.TopicId, cancellationToken);
            if(topic == null)
                return ResultBase<SubmitParagraphResponse>.Failure(new Error("topic_not_found", "Không tìm thấy chủ đề"));
            if(!WritingRules.isValidateLength(text, request.Language, topic.LevelId))
                return ResultBase<SubmitParagraphResponse>.Failure(new Error("invalid_length", "Độ dài văn bản không hợp lệ"));

            var today = WritingRules.Today();
            if(!await _repository.TryReserve(request.UserId, today, WritingRules.MaxDailySubmissions, cancellationToken))
                return ResultBase<SubmitParagraphResponse>.Failure(new Error("daily_limit_exceeded", "Bạn đã đạt giới hạn nộp bài trong ngày"));

            var succeeded = false;
            try
            {
                var grade = await GradeWithRetry(topic, text, request, cancellationToken);
                if (grade == null)
                    return ResultBase<SubmitParagraphResponse>.Failure(new Error("grading_failed", "Không thể chấm điểm bài viết"));
                
                var c = grade.Criteria;
                var overall = Math.Round((c.Grammar + c.Vocabulary + c.Coherence + c.Cohesion + c.TaskAchievement) / 5, 1);

                // Bỏ lỗi AI "bịa" ra: đoạn original không có trong bài
                var issues = grade.Issues
                    .Where(i => Categories.Contains(i.Category?.ToLowerInvariant() ?? "") &&!string.IsNullOrEmpty(i.Original) && text.Contains(i.Original))
                    .ToList();
                var feedback = new ParagraphFeedback(overall, c, issues, grade.Rewritten);

                await _repository.AddSubmission(new WritingSubmission
                {
                    UserId = request.UserId,
                    WritingTopicId = topic.TopicId,   // chỉ gán Id, không gán navigation WritingTopic
                    Language = request.Language,
                    Content = text,
                    Score = overall,
                    Feedback = JsonSerializer.Serialize(feedback, JsonSerializerOptions.Web),
                    SubmissionDate = DateTime.UtcNow
                }, cancellationToken);
                // Bài đã lưu thì lượt đã được dùng, lỗi phía sau không hoàn lượt nữa
                succeeded = true;

                var usedCount = await _repository.GetUsedCount(request.UserId, today, cancellationToken);
                return ResultBase<SubmitParagraphResponse>.Success(new SubmitParagraphResponse(feedback, new ParagraphUsage(usedCount, WritingRules.MaxDailySubmissions)));
            }
            finally
            {
                if (!succeeded) await _repository.Refund(request.UserId, today);
            }
        }

        private async Task<AiGrade> GradeWithRetry(WritingTopic topic, string text, SubmitParagraphCommand request, CancellationToken ct)
        {
            for(var attempt = 0; attempt < 2; attempt++)
            {
                try
                {
                    var grade = await _feedbackService.Grade(topic.TopicEnglish, text, request.Language, request.UiLanguage, topic.LevelId, ct);
                    if (IsValid(grade)) return grade;
                }
                // TaskCanceledException mà request không bị hủy nghĩa là AI trả lời quá lâu (timeout)
                catch (Exception ex) when (ex is HttpRequestException or JsonException or InvalidOperationException
                    || (ex is TaskCanceledException && !ct.IsCancellationRequested))
                {
                    // thử lại một lần
                }
            }
            return null;
        }

        private static bool IsValid(AiGrade grade)
        {
            return grade?.Criteria != null && grade.Issues != null
                && !string.IsNullOrWhiteSpace(grade.Rewritten)
                && new[] { grade.Criteria.Grammar, grade.Criteria.Vocabulary, grade.Criteria.Coherence, grade.Criteria.Cohesion, grade.Criteria.TaskAchievement }.All(x => x >= 0 && x <= 10);
        }

        private static ResultBase<SubmitParagraphResponse> InvalidResult(string code, string message)
        {
            return ResultBase<SubmitParagraphResponse>.Failure(new Error(code, message));
        }
    }
}
