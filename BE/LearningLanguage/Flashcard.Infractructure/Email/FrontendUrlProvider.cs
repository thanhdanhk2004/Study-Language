using Flashcard.Application.Features.FlashcardShare.Email;
using Flashcard.Infractructure.Options;
using Microsoft.Extensions.Options;

namespace Flashcard.Infractructure.Email
{
    public class FrontendUrlProvider : IFrontendUrlProvider
    {
        private readonly IOptions<FrontendOptions> _options;

        public FrontendUrlProvider(IOptions<FrontendOptions> options)
        {
            _options = options;
        }

        public string BaseUrl => _options.Value.BaseUrl;
    }
}
