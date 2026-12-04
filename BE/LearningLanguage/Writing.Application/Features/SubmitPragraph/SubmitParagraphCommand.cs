using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Text;
using Writing.Domain.Model;

namespace Writing.Application.Features.SubmitPragraph
{
    public class SubmitParagraphCommand : IRequest<ResultBase<SubmitParagraphResponse>>
    {
        [System.Text.Json.Serialization.JsonIgnore] // lấy từ token, không nhận từ client
        public int UserId { get; set; }
        public int TopicId { get; set; }
        public string Text { get; set; }
        public string Language { get; set; }
        public string UiLanguage { get; set; } = "vi";
    }
}
