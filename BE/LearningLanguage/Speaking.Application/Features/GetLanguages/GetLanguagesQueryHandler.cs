using MediatR;
using SharedKernel.Result;
using Speaking.Domain.IRepositories;

namespace Speaking.Application.Features.GetLanguages
{
    public class GetLanguagesQueryHandler : IRequestHandler<GetLanguagesQuery, ResultBase<List<LanguageDto>>>
    {
        private readonly ISpeakingLanguageRepository _languageRepository;
        public GetLanguagesQueryHandler(ISpeakingLanguageRepository languageRepository)
        {
            _languageRepository = languageRepository;
        }

        public async Task<ResultBase<List<LanguageDto>>> Handle(GetLanguagesQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var languages = await _languageRepository.GetAllAsync(cancellationToken);
                var dtos = languages.Select(l => new LanguageDto
                {
                    Code = l.Code,
                    DisplayName = l.DisplayName,
                    Voices = l.CharacterVoices.Select(v => v.VoiceName).Distinct().OrderBy(v => v).ToList()
                }).ToList();
                return ResultBase<List<LanguageDto>>.Success(dtos);
            }
            catch (Exception ex)
            {
                return ResultBase<List<LanguageDto>>.Failure(new Error("GetLanguagesQueryHandler.Handle", ex.Message));
            }
        }
    }
}
