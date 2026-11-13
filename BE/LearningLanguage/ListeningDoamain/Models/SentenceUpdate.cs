using System;
using System.Collections.Generic;
using System.Text;

namespace Listening.Domain.Models
{
    //Mô tả những gì thay đổi từ người dùng
    public record BlankUpdate(int WordIndex, string Answer);
    public record SentenceUpdate(int SentenceID, string Text, IReadOnlyList<BlankUpdate> Blanks);
}
