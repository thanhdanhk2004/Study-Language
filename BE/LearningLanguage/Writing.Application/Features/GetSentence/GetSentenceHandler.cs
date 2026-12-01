using MediatR;
using SharedKernel.Result;
using Writing.Domain.IRepositories;
using Writing.Domain.Model;

namespace Writing.Application.Features.GetSentence
{
    public class GetSentenceHandler : IRequestHandler<GetSentenceQuery, ResultBase<SentenceResponse>>
    {
        private readonly IWritingRepositories _writingRepositories;
        public GetSentenceHandler(IWritingRepositories writingRepositories)
        {
            _writingRepositories = writingRepositories;
        }

        public async Task<ResultBase<SentenceResponse>> Handle(GetSentenceQuery request, CancellationToken cancellationToken)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(request.Language) || request.Level <= 0)
                    return ResultBase<SentenceResponse>.Failure(new Error("Input error"));

                var result = await _writingRepositories.GetSentence(request.Level, request.Language);
                if (result == null)
                    return ResultBase<SentenceResponse>.Failure(new Error("Không tìm thấy câu phù hợp."));

                return ResultBase<SentenceResponse>.Success(result);
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                return ResultBase<SentenceResponse>.Failure(new Error(ex.Message));
            }
        }
    }
}
