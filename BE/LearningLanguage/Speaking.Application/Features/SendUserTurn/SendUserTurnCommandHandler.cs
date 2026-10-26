using MediatR;
using SharedKernel.Result;
using Speaking.Application.Common;
using Speaking.Domain.Entities;
using Speaking.Domain.Enums;
using Speaking.Domain.IRepositories;
using Speaking.Domain.Services;

namespace Speaking.Application.Features.SendUserTurn
{
    public class SendUserTurnCommandHandler : IRequestHandler<SendUserTurnCommand, ResultBase<SpeakingTurnResponse>>
    {
        private readonly ICharacterRepository _characterRepository;
        private readonly ISpeakingLanguageRepository _languageRepository;
        private readonly IConversationRepository _conversationRepository;
        private readonly ISpeechToTextService _sttService;
        private readonly IAiChatService _chatService;
        private readonly ITextToSpeechService _ttsService;

        public SendUserTurnCommandHandler(
            ICharacterRepository characterRepository,
            ISpeakingLanguageRepository languageRepository,
            IConversationRepository conversationRepository,
            ISpeechToTextService sttService,
            IAiChatService chatService,
            ITextToSpeechService ttsService)
        {
            _characterRepository = characterRepository;
            _languageRepository = languageRepository;
            _conversationRepository = conversationRepository;
            _sttService = sttService;
            _chatService = chatService;
            _ttsService = ttsService;
        }

        public async Task<ResultBase<SpeakingTurnResponse>> Handle(SendUserTurnCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var conversation = await _conversationRepository.GetByIdAsync(request.ConversationId, cancellationToken);
                // Same message for "missing" and "not yours" so conversation ids cannot be probed.
                if (conversation == null || conversation.UserId != request.UserId)
                    return ResultBase<SpeakingTurnResponse>.Failure(new Error("Conversation not found."));
                if (conversation.Status != ConversationStatus.Active)
                    return ResultBase<SpeakingTurnResponse>.Failure(new Error("Conversation has already ended."));

                var character = await _characterRepository.GetByIdAsync(conversation.CharacterId, cancellationToken);
                if (character == null)
                    return ResultBase<SpeakingTurnResponse>.Failure(new Error("Character not found."));

                var language = await _languageRepository.GetByCodeAsync(conversation.LanguageCode, cancellationToken);
                var characterVoice = await _characterRepository.GetVoiceAsync(character.Id, conversation.LanguageCode, cancellationToken);
                if (language == null || characterVoice == null)
                    return ResultBase<SpeakingTurnResponse>.Failure(new Error("Language is not supported."));

                // 1. Speech -> text (or typed text)
                string userText;
                if (request.Audio != null)
                    userText = await _sttService.TranscribeAsync(request.Audio, request.AudioFileName ?? "audio.webm", language.Code, cancellationToken);
                else
                    userText = request.Text?.Trim() ?? string.Empty;

                if (string.IsNullOrWhiteSpace(userText))
                    return ResultBase<SpeakingTurnResponse>.Failure(new Error("No speech detected. Please try again."));

                // 2. Persist the user turn, then ask the model with the latest history
                await _conversationRepository.AddMessageAsync(new Messages
                {
                    ConversationId = conversation.Id,
                    Role = MessageRole.User,
                    Content = userText,
                    CreatedAt = DateTime.UtcNow
                }, cancellationToken);

                var history = await _conversationRepository.GetMessagesAsync(conversation.Id, ChatHistory.MaxMessages, cancellationToken);
                var systemPrompt = ChatHistory.BuildSystemPrompt(character, language, conversation.Topic);
                var reply = await _chatService.GenerateReplyAsync(systemPrompt, ChatHistory.ToTurns(history), cancellationToken);

                await _conversationRepository.AddMessageAsync(new Messages
                {
                    ConversationId = conversation.Id,
                    Role = MessageRole.Assistant,
                    Content = reply,
                    CreatedAt = DateTime.UtcNow
                }, cancellationToken);

                // 3. Text -> speech; a TTS failure should not lose the reply text
                string? audioBase64 = null;
                try
                {
                    var voiceId = VoiceSelector.Resolve(request.VoiceId, characterVoice, language.Code);
                    audioBase64 = Convert.ToBase64String(await _ttsService.SynthesizeAsync(reply, voiceId, cancellationToken));
                }
                catch
                {
                }

                return ResultBase<SpeakingTurnResponse>.Success(new SpeakingTurnResponse
                {
                    ConversationId = conversation.Id,
                    UserText = userText,
                    ReplyText = reply,
                    ReplyAudioBase64 = audioBase64
                });
            }
            catch (Exception ex)
            {
                return ResultBase<SpeakingTurnResponse>.Failure(new Error("SendUserTurnCommandHandler.Handle", ex.Message));
            }
        }
    }
}
