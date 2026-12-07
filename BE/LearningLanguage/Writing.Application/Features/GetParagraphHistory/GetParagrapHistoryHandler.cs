using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Text;

namespace Writing.Application.Features.GetParagraphHistory
{
    public class GetParagrapHistoryHandler : IRequestHandler<GetParagraphHistoryQuery, ResultBase<List<Writing.Domain.Model.ParagraphItemHistory>>>
    {
        private readonly Writing.Domain.IRepositories.IWritingPragraphRepository _repository;
        public GetParagrapHistoryHandler(Writing.Domain.IRepositories.IWritingPragraphRepository repository)
        {
            _repository = repository;
        }
        public async Task<ResultBase<List<Writing.Domain.Model.ParagraphItemHistory>>> Handle(GetParagraphHistoryQuery request, CancellationToken cancellationToken)
        {
            var history = await _repository.GetSubmissionHistory(request.UserId, Writing.Application.Common.WritingRules.HistoryLimit, cancellationToken);
            return ResultBase<List<Writing.Domain.Model.ParagraphItemHistory>>.Success(history);
        }
    
    }
}
