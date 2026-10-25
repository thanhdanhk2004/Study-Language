using MediatR;
using SharedKernel.Result;
using Speaking.Domain.Enums;
using Speaking.Domain.IRepositories;
using Speaking.Domain.Services;

namespace Speaking.Application.Features.EndConversation
{
    public class EndConversationCommandHandler : IRequestHandler<EndConversationCommand, ResultBase<EndConversationResponse>>
    {
        private const string SummaryPrompt =
            "You review an English speaking-practice conversation between a learner (User) and a partner (Assistant). " +
            "Write a short summary in 3-4 sentences: what was discussed, the learner's most frequent mistakes, " +
            "and one concrete suggestion to improve. Address the learner as 'you'.";

        private readonly IConversationRepository _conversationRepository;
        private readonly IAiChatService _chatService;

        public EndConversationCommandHandler(IConversationRepository conversationRepository, IAiChatService chatService)
        {
            _conversationRepository = conversationRepository;
            _chatService = chatService;
        }

        public async Task<ResultBase<EndConversationResponse>> Handle(EndConversationCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var conversation = await _conversationRepository.GetByIdAsync(request.ConversationId, cancellationToken);
                if (conversation == null || conversation.UserId != request.UserId)
                    return ResultBase<EndConversationResponse>.Failure(new Error("Conversation not found."));
                if (conversation.Status != ConversationStatus.Active)
                    return ResultBase<EndConversationResponse>.Failure(new Error("Conversation has already ended."));

                var messages = await _conversationRepository.GetMessagesAsync(conversation.Id, null, cancellationToken);

                // The summary is best-effort: ending the session must not depend on the AI provider.
                string? summary = null;
                if (messages.Any(m => m.Role == MessageRole.User))
                {
                    try
                    {
                        var transcript = string.Join("\n", messages.Select(m => $"{m.Role}: {m.Content}"));
                        // Needs more room than a spoken reply: it must cover topic, mistakes, and a suggestion.
                        summary = await _chatService.GenerateReplyAsync(
                            SummaryPrompt,
                            new[] { new ChatTurn(MessageRole.User, transcript) },
                            cancellationToken,
                            maxOutputTokens: 400);
                    }
                    catch
                    {
                    }
                }

                var now = DateTime.UtcNow;
                conversation.Status = ConversationStatus.Completed;
                conversation.EndAt = now;
                conversation.DurationSeconds = (int)Math.Max(0, (now - conversation.StartAt).TotalSeconds);
                conversation.Summary = summary;
                await _conversationRepository.UpdateAsync(conversation, cancellationToken);

                return ResultBase<EndConversationResponse>.Success(new EndConversationResponse
                {
                    ConversationId = conversation.Id,
                    DurationSeconds = conversation.DurationSeconds,
                    Summary = summary
                });
            }
            catch (Exception ex)
            {
                return ResultBase<EndConversationResponse>.Failure(new Error("EndConversationCommandHandler.Handle", ex.Message));
            }
        }
    }
}
