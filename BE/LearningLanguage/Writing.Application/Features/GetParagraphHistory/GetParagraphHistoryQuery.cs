using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Text;

namespace Writing.Application.Features.GetParagraphHistory
{
    public record GetParagraphHistoryQuery(int UserId) : IRequest<ResultBase<List<Writing.Domain.Model.ParagraphItemHistory>>>
    {
    }
}
