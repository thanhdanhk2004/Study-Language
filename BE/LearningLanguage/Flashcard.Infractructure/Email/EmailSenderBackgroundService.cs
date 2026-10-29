using Flashcard.Application.Common.Email;
using Flashcard.Infractructure.Options;
using MailKit.Net.Smtp;
using MailKit.Security;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using MimeKit;

namespace Flashcard.Infractructure.Email
{
    public class EmailSenderBackgroundService : BackgroundService
    {
        private readonly EmailChannelQueue _queue;
        private readonly IOptions<EmailOptions> _emailOptions;
        private readonly ILogger<EmailSenderBackgroundService> _logger;

        public EmailSenderBackgroundService(
            EmailChannelQueue queue,
            IOptions<EmailOptions> emailOptions,
            ILogger<EmailSenderBackgroundService> logger)
        {
            _queue = queue;
            _emailOptions = emailOptions;
            _logger = logger;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            await foreach (var job in _queue.Reader.ReadAllAsync(stoppingToken))
            {
                try
                {
                    await SendAsync(job, stoppingToken);
                    _logger.LogInformation("Email sent to {Recipient}", job.Recipient);
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Failed to send email to {Recipient}", job.Recipient);
                }
            }
        }

        private async Task SendAsync(EmailJob job, CancellationToken cancellationToken)
        {
            var options = _emailOptions.Value;

            var message = new MimeMessage();
            message.From.Add(new MailboxAddress(options.FromName, options.FromAddress));
            message.To.Add(MailboxAddress.Parse(job.Recipient));
            message.Subject = job.Subject;
            message.Body = new TextPart("html") { Text = job.Body };

            using var client = new SmtpClient();
            await client.ConnectAsync(options.SmtpHost, options.SmtpPort, SecureSocketOptions.StartTls, cancellationToken);
            await client.AuthenticateAsync(options.Username, options.Password, cancellationToken);
            await client.SendAsync(message, cancellationToken);
            await client.DisconnectAsync(true, cancellationToken);
        }
    }
}
