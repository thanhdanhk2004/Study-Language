using MediatR;
using SharedKernel.Result;

namespace Speaking.Application.Features.GetCharacters
{
    public class GetCharactersQuery : IRequest<ResultBase<List<CharacterDto>>>
    {
    }

    public class CharacterDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Avatar { get; set; } = string.Empty;
        public string LanguageCode { get; set; } = string.Empty;
    }
}
