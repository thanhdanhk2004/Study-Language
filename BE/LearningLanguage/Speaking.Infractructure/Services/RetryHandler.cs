using System.Net;
using System.Net.Http.Headers;

namespace Speaking.Infractructure.Services
{
    /// <summary>Retries transient provider errors (429/503) a couple of times with a short back-off.</summary>
    public class RetryHandler : DelegatingHandler
    {
        private const int MaxRetries = 2;

        protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken ct)
        {
            // Sending a request disposes its content, so buffer the body once and rebuild it for every attempt.
            byte[]? body = null;
            HttpContentHeaders? contentHeaders = null;
            if (request.Content != null)
            {
                body = await request.Content.ReadAsByteArrayAsync(ct);
                contentHeaders = request.Content.Headers;
            }

            for (var attempt = 0; ; attempt++)
            {
                using var attemptRequest = Clone(request, body, contentHeaders);
                var response = await base.SendAsync(attemptRequest, ct);
                if (attempt >= MaxRetries || (response.StatusCode != HttpStatusCode.ServiceUnavailable
                                              && response.StatusCode != HttpStatusCode.TooManyRequests))
                    return response;

                response.Dispose();
                await Task.Delay(TimeSpan.FromSeconds(attempt + 1), ct);
            }
        }

        private static HttpRequestMessage Clone(HttpRequestMessage original, byte[]? body, HttpContentHeaders? contentHeaders)
        {
            var clone = new HttpRequestMessage(original.Method, original.RequestUri);
            foreach (var header in original.Headers)
                clone.Headers.TryAddWithoutValidation(header.Key, header.Value);

            if (body != null)
            {
                clone.Content = new ByteArrayContent(body);
                foreach (var header in contentHeaders!)
                    clone.Content.Headers.TryAddWithoutValidation(header.Key, header.Value);
            }
            return clone;
        }
    }
}
