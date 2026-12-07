using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Text;
using Writing.Domain.Model;

namespace Writing.Application.Features.GetParagraphSubmission
{
    public record class GetParagraphSubmissionQuery(int UserId, int SubmissionId) : IRequest<ResultBase<ParagraphDetailHistory>>
    {
    }
}
