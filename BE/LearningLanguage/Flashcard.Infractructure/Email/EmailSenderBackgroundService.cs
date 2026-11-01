using Flashcard.Application.Features.FlashcardShare.Email;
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
        private readonly EmailChanelQueue _emailChanelQueue;
        private readonly IOptions<EmailOptions> _emailOptions;
        private readonly ILogger<EmailSenderBackgroundService> _logger;

        public EmailSenderBackgroundService(EmailChanelQueue emailChanelQueue, IOptions<EmailOptions> emailOptions, ILogger<EmailSenderBackgroundService> logger)
        {
            _emailChanelQueue = emailChanelQueue;
            _emailOptions = emailOptions;
            _logger = logger;
        }
        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            await foreach (var job in _emailChanelQueue.Reader.ReadAllAsync(stoppingToken))
            {
                try
                {
                    await SendAsync(job, stoppingToken);
                    _logger.LogInformation("Email sent to {Email}", job.To);
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Error sending email to {Email}", job.To);
                }
            }
        }

        private async Task SendAsync(EmailJob emailJob, CancellationToken cancellationToken)
        {
            var options = _emailOptions.Value;
            var message = new MimeMessage();
            message.From.Add(new MailboxAddress(options.FromName, options.FromAddress));
            message.To.Add(MailboxAddress.Parse(emailJob.To));
            message.Subject = emailJob.Subject;
            message.Body = new TextPart("html") { Text = emailJob.Body };

            using var client = new SmtpClient();
            await client.ConnectAsync(options.Host, options.Port, SecureSocketOptions.StartTls, cancellationToken);
            await client.AuthenticateAsync(options.Username, options.Password, cancellationToken);
            await client.SendAsync(message, cancellationToken);
            await client.DisconnectAsync(true, cancellationToken);
        }
    }
}
