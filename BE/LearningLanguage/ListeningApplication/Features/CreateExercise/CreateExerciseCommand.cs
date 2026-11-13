using Listening.Application.Common;
using MediatR;
using SharedKernel.Result;

namespace Listening.Application.Features.CreateExercise
{
    public class CreateExerciseCommand : IRequest<ResultBase<ExerciseResponse>>
    {
        public int UserId { get; set; }
        public string Title { get; set; } = string.Empty;
        /// <summary>Ngôn ngữ trong audio, vd "en".</summary>
        public string LanguageCode { get; set; } = string.Empty;
        public int BlankRatio { get; set; }
        public bool PreferContentWords { get; set; } = true;
        /// <summary>Thời lượng do FE đọc từ file; chỉ dùng để chặn sớm, giá trị lưu lấy theo kết quả Whisper.</summary>
        public int DurationSeconds { get; set; }
        public string FileName { get; set; } = string.Empty;
        /// <summary>
        /// Mỗi lần gọi phải trả về một stream MỚI, đang ở vị trí 0. Handler đọc file tối đa 3 lần (băm hash,
        /// gửi Whisper, lưu file) và mỗi nơi đóng stream của nó, nên không thể dùng chung một stream.
        /// </summary>
        public Func<Stream> OpenAudio { get; set; } = null!;
    }
}
