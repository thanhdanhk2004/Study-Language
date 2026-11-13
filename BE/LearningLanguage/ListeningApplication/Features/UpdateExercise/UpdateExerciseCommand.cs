using MediatR;
using SharedKernel.Result;

namespace Listening.Application.Features.UpdateExercise
{
    public class UpdateExerciseCommand : IRequest<ResultBase<bool>>
    {
        public int UserId { get; set; }
        public int ExerciseId { get; set; }
        public string Title { get; set; } = string.Empty;
        public List<UpdateSentenceItem> Sentences { get; set; } = new();
    }

    public class UpdateSentenceItem
    {
        public int Id { get; set; }
        public string Text { get; set; } = string.Empty;
        /// <summary>Chỉ số từ cần đục lỗ. Đáp án do server tự lấy từ chữ của câu, không nhận từ client.</summary>
        public List<int> BlankIndexes { get; set; } = new();
    }
}
