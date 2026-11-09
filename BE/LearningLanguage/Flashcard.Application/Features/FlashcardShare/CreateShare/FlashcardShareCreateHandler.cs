using Flashcard.Application.Features.FlashcardShare.Email;
using Flashcard.Domain.IRepositories;
using MediatR;
using SharedKernel.Result;
using System.Net;

namespace Flashcard.Application.Features.FlashcardShare.CreateShare
{
    public class FlashcardShareCreateHandler : IRequestHandler<FlashcardShareCreateCommand, ResultBase<bool>>
    {
        private readonly IFlashcardSetShareRepository _flashcardSetShareRepository;
        private readonly IEmailQueue _emailQueue;
        private readonly IFlashcardsetRepository _flashcardsetRepository;
        private readonly IFrontendUrlProvider _frontendUrlProvider;


        public FlashcardShareCreateHandler(IFlashcardSetShareRepository flashcardSetShareRepository, IEmailQueue emailQueue, IFlashcardsetRepository flashcardsetRepository, IFrontendUrlProvider frontendUrlProvider)
        {
            _flashcardSetShareRepository = flashcardSetShareRepository;
            _emailQueue = emailQueue;
            _flashcardsetRepository = flashcardsetRepository;
            _frontendUrlProvider = frontendUrlProvider;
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

            // Only the owner of the set may share it.
            if (!await Common.FlashcardAccess.IsOwnerAsync(_flashcardsetRepository, request.FlashcardSetID, request.UserId))
            {
                return ResultBase<bool>.Failure(new Error("Flashcard set not found or you do not have permission to share it"));
            }

            var permissions = await _flashcardSetShareRepository.GetSharePermissionsAsync();
            if (!permissions.Any(p => p.SharePermissionId == request.PermissionID))
            {
                return ResultBase<bool>.Failure(new Error("Invalid permission"));
            }

            var result = await _flashcardSetShareRepository.ShareFlashcardSetAsync(request.FlashcardSetID, request.ShareWithEmail, request.Message, request.PermissionID);
            if (!result)
            {
                return ResultBase<bool>.Failure(new Error("Failed to share flashcard set"));
            }
            await EnqueueShareEmailAsync(request, cancellationToken);

            return ResultBase<bool>.Success(true);
        }

        private async Task EnqueueShareEmailAsync(FlashcardShareCreateCommand request, CancellationToken cancellation)
        {
            var flashcardSet = await _flashcardsetRepository.GetFlashcardSetAsync(request.FlashcardSetID, request.UserId);
            string setName = flashcardSet?.FlashcardSetName ?? "Flashcard Set";
            var subject = $"You have been invited to collaborate on the flashcard set: {setName}";
            var link = $"{_frontendUrlProvider.BaseUrl.TrimEnd('/')}/flashcard-sets/{request.FlashcardSetID}";
            var body = BuildShareEmailBody(setName, request.Message, link);

            var recipientEmail = request.ShareWithEmail.Split(',',
                StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);

            foreach (var email in recipientEmail)
            {
                await _emailQueue.EnqueueAsync(new EmailJob
                (email, subject, body), cancellation);
            }
        }

        private static string BuildShareEmailBody(string setName, string? message, string link)
        {
            var safeSetName = WebUtility.HtmlEncode(setName);
            var safeLink = WebUtility.HtmlEncode(link);
            var messageBlock = string.IsNullOrWhiteSpace(message)
                ? ""
                : $"""
                   <tr>
                     <td style="padding:0 24px;">
                       <div style="height:1px;line-height:1px;font-size:1px;background-color:#ddd6fe;">&nbsp;</div>
                     </td>
                   </tr>
                   <tr>
                     <td style="padding:18px 24px 22px;">
                       <p style="margin:0 0 6px;color:#7c3aed;font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;">Lời nhắn</p>
                       <p style="margin:0;color:#4c1d95;font-size:15px;line-height:1.6;font-style:italic;">“{WebUtility.HtmlEncode(message)}”</p>
                     </td>
                   </tr>
                   """;

            return $"""
                <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;font-size:1px;line-height:1px;">
                  Bạn vừa nhận được một bộ flashcard mới trên Study Language. Vào học ngay nhé!
                </div>

                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#eef0f7;font-family:'Segoe UI',Roboto,Arial,Helvetica,sans-serif;">
                  <tr>
                    <td align="center" style="padding:40px 16px;">

                      <table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:560px;background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 8px 30px rgba(79,70,229,0.12);">

                        <tr>
                          <td align="center" bgcolor="#6366f1" style="background-color:#6366f1;background-image:linear-gradient(135deg,#4f46e5 0%,#7c3aed 100%);padding:40px 32px 36px;">
                            <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                              <tr>
                                <td align="center" style="background-color:rgba(255,255,255,0.18);border-radius:999px;padding:6px 16px;color:#ffffff;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;">
                                  Study Language
                                </td>
                              </tr>
                            </table>
                            <div style="font-size:48px;line-height:1;margin:24px 0 12px;">📚</div>
                            <h1 style="margin:0;color:#ffffff;font-size:24px;line-height:1.3;font-weight:700;">Bạn vừa được chia sẻ flashcard!</h1>
                            <p style="margin:10px 0 0;color:#e0e7ff;font-size:14px;line-height:1.5;">Một bộ thẻ mới đang chờ bạn khám phá</p>
                          </td>
                        </tr>

                        <tr>
                          <td style="padding:36px 40px 8px;">
                            <p style="margin:0 0 20px;color:#374151;font-size:15px;line-height:1.7;">
                              Xin chào 👋,<br>
                              Ai đó vừa chia sẻ cho bạn bộ flashcard sau:
                            </p>

                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f5f3ff;border:1px solid #ddd6fe;border-radius:12px;">
                              <tr>
                                <td style="padding:22px 24px;">
                                  <p style="margin:0 0 6px;color:#7c3aed;font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;">Bộ flashcard</p>
                                  <p style="margin:0;color:#312e81;font-size:20px;line-height:1.4;font-weight:700;">{safeSetName}</p>
                                </td>
                              </tr>
                              {messageBlock}
                            </table>
                          </td>
                        </tr>

                        <tr>
                          <td align="center" style="padding:28px 40px 12px;">
                            <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                              <tr>
                                <td align="center" bgcolor="#4f46e5" style="background-color:#4f46e5;border-radius:10px;">
                                  <a href="{safeLink}" target="_blank" style="display:inline-block;padding:14px 36px;color:#ffffff;font-size:15px;font-weight:700;text-decoration:none;border-radius:10px;">Bắt đầu học ngay →</a>
                                </td>
                              </tr>
                            </table>
                          </td>
                        </tr>

                        <tr>
                          <td style="padding:12px 40px 36px;">
                            <p style="margin:0;color:#6b7280;font-size:13px;line-height:1.7;text-align:center;">
                              Hoặc đăng nhập vào ứng dụng <strong style="color:#4f46e5;">Study Language</strong> để xem bộ thẻ này.
                            </p>
                          </td>
                        </tr>

                        <tr>
                          <td align="center" bgcolor="#f9fafb" style="background-color:#f9fafb;border-top:1px solid #eceef3;padding:22px 32px;">
                            <p style="margin:0 0 4px;color:#6b7280;font-size:12px;font-weight:600;">Study Language</p>
                            <p style="margin:0;color:#9ca3af;font-size:12px;line-height:1.6;">Email này được gửi tự động từ hệ thống Study Language.<br>Vui lòng không trả lời trực tiếp email này.</p>
                          </td>
                        </tr>

                      </table>

                    </td>
                  </tr>
                </table>
                """;
        }
    }
}
