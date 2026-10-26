using MediatR;
using SharedKernel.Result;

namespace Speaking.Application.Features.GetLanguages
{
    public class GetLanguagesQuery : IRequest<ResultBase<List<LanguageDto>>>
    {
    }

    public class LanguageDto
    {
        public string Code { get; set; } = string.Empty;
        public string DisplayName { get; set; } = string.Empty;
        /// <summary>Voices that can be picked to override the character's voice in this language.</summary>
        public List<string> Voices { get; set; } = new();
    }
}
