using MediatR;
using SharedKernel.Result;
using Speaking.Application.Common;
using Speaking.Domain.Entities;
using Speaking.Domain.Enums;
using Speaking.Domain.IRepositories;
using Speaking.Domain.Services;

namespace Speaking.Application.Features.StartConversation
{
    public class StartConversationCommandHandler : IRequestHandler<StartConversationCommand, ResultBase<SpeakingTurnResponse>>
    {
        private readonly ICharacterRepository _characterRepository;
        private readonly IConversationRepository _conversationRepository;
        private readonly IAiChatService _chatService;
        private readonly ITextToSpeechService _ttsService;

        public StartConversationCommandHandler(
            ICharacterRepository characterRepository,
            IConversationRepository conversationRepository,
            IAiChatService chatService,
            ITextToSpeechService ttsService)
        {
            _characterRepository = characterRepository;
            _conversationRepository = conversationRepository;
            _chatService = chatService;
            _ttsService = ttsService;
        }

        public async Task<ResultBase<SpeakingTurnResponse>> Handle(StartConversationCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var character = await _characterRepository.GetByIdAsync(request.CharacterId, cancellationToken);
                if (character == null)
                    return ResultBase<SpeakingTurnResponse>.Failure(new Error("Character not found."));

                // Generate the greeting before persisting so a provider failure leaves no empty conversation behind.
                var systemPrompt = ChatHistory.BuildSystemPrompt(character, request.Topic);
                var greeting = await _chatService.GenerateReplyAsync(systemPrompt, ChatHistory.ToTurns(Array.Empty<Messages>()), cancellationToken);

                var now = DateTime.UtcNow;
                var conversation = new Conversations
                {
                    CharacterId = character.Id,
                    UserId = request.UserId,
                    Topic = request.Topic,
                    Status = ConversationStatus.Active,
                    StartAt = now
                };
                var conversationId = await _conversationRepository.CreateAsync(conversation, cancellationToken);

                await _conversationRepository.AddMessageAsync(new Messages
                {
                    ConversationId = conversationId,
                    Role = MessageRole.Assistant,
                    Content = greeting,
                    CreatedAt = DateTime.UtcNow
                }, cancellationToken);

                return ResultBase<SpeakingTurnResponse>.Success(new SpeakingTurnResponse
                {
                    ConversationId = conversationId,
                    ReplyText = greeting,
                    ReplyAudioBase64 = await TrySynthesizeAsync(
                        greeting,
                        string.IsNullOrWhiteSpace(request.VoiceId) ? character.VoiceId : request.VoiceId,
                        cancellationToken)
                });
            }
            catch (Exception ex)
            {
                return ResultBase<SpeakingTurnResponse>.Failure(new Error("StartConversationCommandHandler.Handle", ex.Message));
            }
        }

        private async Task<string?> TrySynthesizeAsync(string text, string voiceId, CancellationToken ct)
        {
            try
            {
                return Convert.ToBase64String(await _ttsService.SynthesizeAsync(text, voiceId, ct));
            }
            catch
            {
                return null;
            }
        }
    }
}
