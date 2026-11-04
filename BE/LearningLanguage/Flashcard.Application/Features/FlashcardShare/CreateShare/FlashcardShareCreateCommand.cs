using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Text;

namespace Flashcard.Application.Features.FlashcardShare.CreateShare
{
    public class FlashcardShareCreateCommand:IRequest<ResultBase<bool>>
    {
        public int FlashcardSetID { get; set; }
        public string ShareWithEmail { get; set; } = string.Empty;
        public string? Message { get; set; } = string.Empty;
        public int PermissionID { get; set; } = 1;
        public int UserId { get; set; }
    }
}
