using Listening.Domain.Services;
using Listening.Infractructure.Options;
using Microsoft.Extensions.Options;

namespace Listening.Infractructure.Services
{
    // Lưu audio vào thư mục local với tên GUID (không dùng tên file của người dùng để tránh path traversal / trùng tên).
    // Trả về URL tương đối; controller sẽ ghép origin khi trả về cho FE.
    public class LocalAudioStorage : IAudioStorage
    {
        private readonly AudioStorageOptions _options;

        public LocalAudioStorage(IOptions<AudioStorageOptions> options)
        {
            _options = options.Value;
        }

        public async Task<string> StringAsync(Stream audio, string fileName, CancellationToken cancellationToken = default)
        {
            Directory.CreateDirectory(_options.RootPath);
            var name = $"{Guid.NewGuid():N}{Path.GetExtension(fileName).ToLowerInvariant()}";

            await using (var file = File.Create(Path.Combine(_options.RootPath, name)))
                await audio.CopyToAsync(file, cancellationToken);

            return $"{_options.RequestPath}/{name}";
        }
    }
}
