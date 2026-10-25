using MediatR;
using SharedKernel.Result;
using Speaking.Domain.IRepositories;

namespace Speaking.Application.Features.GetCharacters
{
    public class GetCharactersQueryHandler : IRequestHandler<GetCharactersQuery, ResultBase<List<CharacterDto>>>
    {
        private readonly ICharacterRepository _characterRepository;
        public GetCharactersQueryHandler(ICharacterRepository characterRepository)
        {
            _characterRepository = characterRepository;
        }

        public async Task<ResultBase<List<CharacterDto>>> Handle(GetCharactersQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var characters = await _characterRepository.GetAllAsync(cancellationToken);
                var dtos = characters.Select(c => new CharacterDto
                {
                    Id = c.Id,
                    Name = c.Name,
                    Description = c.Description,
                    Avatar = c.Avatar,
                    LanguageCode = c.LanguageCode
                }).ToList();
                return ResultBase<List<CharacterDto>>.Success(dtos);
            }
            catch (Exception ex)
            {
                return ResultBase<List<CharacterDto>>.Failure(new Error("GetCharactersQueryHandler.Handle", ex.Message));
            }
        }
    }
}
