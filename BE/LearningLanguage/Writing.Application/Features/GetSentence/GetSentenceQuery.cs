using MediatR;
using SharedKernel.Result;
using Writing.Domain.Model;

namespace Writing.Application.Features.GetSentence
{
    public class GetSentenceQuery : IRequest<ResultBase<SentenceResponse>>
    {
        public int Level { get; set; }
        public string Language { get; set; } = string.Empty;
    }
}
