using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SharedKernel.IRepositories;

namespace LanguageLearning.Api.Controller
{
    [Route("language")]
    [ApiController]
    public class LanguageController : ControllerBase
    {
        private readonly ILanguageRepository _languageRepository;
        public LanguageController(ILanguageRepository languageRepository)
        {
            _languageRepository = languageRepository;
        }

        [HttpGet]
        [Authorize]
        public async Task<IActionResult> GetLanguages()
        {
            var languages = await _languageRepository.GetAllLanguagesAsync();
            return Ok(languages);
        }
    }
}
