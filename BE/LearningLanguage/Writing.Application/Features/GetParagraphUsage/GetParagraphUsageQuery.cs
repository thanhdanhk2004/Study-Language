using MediatR;
using SharedKernel.Result;
using Writing.Domain.Model;

namespace Writing.Application.Features.GetParagraphUsage
{
    public record GetParagraphUsageQuery(int UserId) : IRequest<ResultBase<ParagraphUsage>>;
}
