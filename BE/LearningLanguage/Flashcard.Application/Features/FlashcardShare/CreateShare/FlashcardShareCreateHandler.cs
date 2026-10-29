using Flashcard.Application.Common.Email;
using Flashcard.Domain.IRepositories;
using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Net;
using System.Text;

namespace Flashcard.Application.Features.FlashcardShare.CreateShare
{
    public class FlashcardShareCreateHandler : IRequestHandler<FlashcardShareCreateCommand, ResultBase<bool>>
    {
        private readonly IFlashcardSetShareRepository _flashcardSetShareRepository;
        private readonly IFlashcardsetRepository _flashcardsetRepository;
        private readonly IEmailQueue _emailQueue;

        public FlashcardShareCreateHandler(
            IFlashcardSetShareRepository flashcardSetShareRepository,
            IFlashcardsetRepository flashcardsetRepository,
            IEmailQueue emailQueue)
        {
            _flashcardSetShareRepository = flashcardSetShareRepository;
            _flashcardsetRepository = flashcardsetRepository;
            _emailQueue = emailQueue;
        }

        public async Task<ResultBase<bool>> Handle(FlashcardShareCreateCommand request, CancellationToken cancellationToken)
        {
            if (request.FlashcardSetID <= 0)
            {
                return ResultBase<bool>.Failure(new Error("Invalid flashcard set ID"));
            }

            if (string.IsNullOrEmpty(request.ShareWithEmail))
            {
                return ResultBase<bool>.Failure(new Error("Invalid email address"));
            }

            string resultCheckEmail = await _flashcardSetShareRepository.CheckEmailExistsAsync(request.ShareWithEmail);
            if (!string.IsNullOrEmpty(resultCheckEmail))
            {
                return ResultBase<bool>.Failure(new Error($"The following emails do not exist: {resultCheckEmail}"));
            }

            await _flashcardSetShareRepository.ShareFlashcardSetAsync(request.FlashcardSetID, request.ShareWithEmail, request.Message, request.PermissionID);

            await EnqueueShareEmailsAsync(request, cancellationToken);

            return ResultBase<bool>.Success(true);
        }

        private async Task EnqueueShareEmailsAsync(FlashcardShareCreateCommand request, CancellationToken cancellationToken)
        {
            var flashcardSet = await _flashcardsetRepository.GetFlashcardSetAsync(request.FlashcardSetID);
            var setName = flashcardSet?.FlashcardSetName ?? "bộ flashcard";

            var subject = $"Bạn vừa được chia sẻ bộ flashcard \"{setName}\"";
            var body = BuildShareEmailBody(setName, request.Message);

            var recipients = request.ShareWithEmail
                .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);

            foreach (var email in recipients)
            {
                await _emailQueue.EnqueueAsync(new EmailJob(email, subject, body), cancellationToken);
            }
        }

        private static string BuildShareEmailBody(string setName, string? message)
        {
            var safeSetName = WebUtility.HtmlEncode(setName);
            var messageBlock = string.IsNullOrWhiteSpace(message)
                ? ""
                : $"""
                   <div style="border-left:3px solid #8b5cf6;background:#f5f3ff;border-radius:6px;padding:12px 16px;margin:0 0 20px;">
                     <p style="margin:0;color:#4c1d95;font-size:14px;font-style:italic;line-height:1.5;">"{WebUtility.HtmlEncode(message)}"</p>
                   </div>
                   """;

            return $"""
                <div style="font-family:Segoe UI,Arial,Helvetica,sans-serif;background-color:#f4f6f8;padding:32px 16px;">
                  <div style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 10px rgba(0,0,0,0.08);">
                    <div style="background:linear-gradient(135deg,#6366f1,#8b5cf6);padding:28px 32px;">
                      <p style="margin:0;color:#e0e7ff;font-size:12px;font-weight:600;letter-spacing:1px;text-transform:uppercase;">Study Language</p>
                      <h1 style="margin:10px 0 0;color:#ffffff;font-size:21px;font-weight:700;">📚 Bạn vừa được chia sẻ flashcard!</h1>
                    </div>
                    <div style="padding:28px 32px;">
                      <p style="margin:0 0 16px;color:#374151;font-size:15px;line-height:1.6;">
                        Ai đó vừa chia sẻ cho bạn bộ flashcard sau:
                      </p>
                      <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:16px 20px;margin-bottom:20px;">
                        <p style="margin:0;color:#4f46e5;font-size:18px;font-weight:700;">{safeSetName}</p>
                      </div>
                      {messageBlock}
                      <p style="margin:0;color:#6b7280;font-size:13px;line-height:1.6;">
                        Đăng nhập vào ứng dụng Study Language để bắt đầu học ngay nhé.
                      </p>
                    </div>
                    <div style="background:#f9fafb;padding:16px 32px;text-align:center;border-top:1px solid #f0f0f0;">
                      <p style="margin:0;color:#9ca3af;font-size:12px;">Email này được gửi tự động từ hệ thống Study Language.</p>
                    </div>
                  </div>
                </div>
                """;
        }
    }
}
