using MediatR;
using SharedKernel.Result;
using Writing.Application.Common;
using Writing.Domain.IRepositories;
using Writing.Domain.Model;

namespace Writing.Application.Features.GetParagraphUsage
{
    public class GetParagraphUsageHandler : IRequestHandler<GetParagraphUsageQuery, ResultBase<ParagraphUsage>>
    {
        private readonly IWritingPragraphRepository _repository;

        public GetParagraphUsageHandler(IWritingPragraphRepository repository)
        {
            _repository = repository;
        }

        public async Task<ResultBase<ParagraphUsage>> Handle(GetParagraphUsageQuery request, CancellationToken cancellationToken)
        {
            var used = await _repository.GetUsedCount(request.UserId, WritingRules.Today(), cancellationToken);
            return ResultBase<ParagraphUsage>.Success(new ParagraphUsage(used, WritingRules.MaxDailySubmissions));
        }
    }
}
