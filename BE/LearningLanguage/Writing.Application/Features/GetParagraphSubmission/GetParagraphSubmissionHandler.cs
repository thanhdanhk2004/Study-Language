using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Text;
using System.Text.Json;
using Writing.Domain.Model;

namespace Writing.Application.Features.GetParagraphSubmission
{
    public class GetParagraphSubmissionHandler : IRequestHandler<GetParagraphSubmissionQuery, ResultBase<ParagraphDetailHistory>>
    {
        private readonly Writing.Domain.IRepositories.IWritingPragraphRepository _repository;
        public GetParagraphSubmissionHandler(Writing.Domain.IRepositories.IWritingPragraphRepository repository)
        {
            _repository = repository;
        }
        public async Task<ResultBase<ParagraphDetailHistory>> Handle(GetParagraphSubmissionQuery request, CancellationToken cancellationToken)
        {
            var submission = await _repository.GetSubmissionDetail(request.SubmissionId, request.UserId, cancellationToken);
            if (submission == null)
                return ResultBase<ParagraphDetailHistory>.Failure(new Error("submission_not_found", "Không tìm thấy bài viết"));

            ParagraphFeedback? feedback;
            try
            {
                feedback = JsonSerializer.Deserialize<ParagraphFeedback>(submission.Feedback, JsonSerializerOptions.Web);
            }
            catch (JsonException)
            {
                feedback = null;
            }
            if (feedback == null)
                return ResultBase<ParagraphDetailHistory>.Failure(new Error("feedback_unreadable", "Không đọc được kết quả chấm của bài này"));

            var topic = submission.WritingTopic;
            return ResultBase<ParagraphDetailHistory>.Success(new ParagraphDetailHistory(
                submission.SubmissionId, topic.TopicVietNamese, topic.TopicEnglish, topic.LevelId,
                submission.Language, submission.SubmissionDate, submission.Content, feedback));
        }
    }
}
