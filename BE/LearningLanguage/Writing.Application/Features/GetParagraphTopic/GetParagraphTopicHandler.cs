using MediatR;
using SharedKernel.Result;
using Writing.Application.Common;
using Writing.Domain.IRepositories;
using Writing.Domain.Model;

namespace Writing.Application.Features.GetParagraphTopic
{
    public class GetParagraphTopicHandler : IRequestHandler<GetParagraphTopicQuery, ResultBase<TopicResponse>>
    {
        private readonly IWritingPragraphRepository _repository;

        public GetParagraphTopicHandler(IWritingPragraphRepository repository)
        {
            _repository = repository;
        }

        public async Task<ResultBase<TopicResponse>> Handle(GetParagraphTopicQuery request, CancellationToken cancellationToken)
        {
            if (!WritingRules.isLanguageSupported(request.Language))
                return ResultBase<TopicResponse>.Failure(new Error("unsupported_language", "Ngôn ngữ không được hỗ trợ"));
            if (request.Level is < 1 or > 3)
                return ResultBase<TopicResponse>.Failure(new Error("invalid_level", "Cấp độ không hợp lệ"));

            var topic = await _repository.GetRandomTopic(request.UserId, request.Level, request.Language, cancellationToken);
            if (topic == null)
                return ResultBase<TopicResponse>.Failure(new Error("topic_not_found", "Không tìm thấy chủ đề"));

            return ResultBase<TopicResponse>.Success(new TopicResponse(topic.TopicId, topic.TopicVietNamese, topic.TopicEnglish));
        }
    }
}
