using MediatR;
using SharedKernel.Result;
using Writing.Domain.Model;

namespace Writing.Application.Features.GetParagraphTopic
{
    public record GetParagraphTopicQuery(int UserId, int Level, string Language) : IRequest<ResultBase<TopicResponse>>;
}
