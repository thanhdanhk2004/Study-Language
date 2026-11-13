using System;
using System.Collections.Generic;
using System.Text;

namespace Listening.Domain.Models
{
    //Dữ liệu trả về từ sau khi gọi whisper API để chuyển đổi audio sang text
    //Dùng record bởi vì nó dữ liệu chỉ để chứa giá trị khoong sửa
    public record TranscriptSegment(string text, double startTime, double endTime);
    public record TranscriptResult(IReadOnlyList<TranscriptSegment> segments);
}
