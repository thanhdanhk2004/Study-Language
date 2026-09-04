using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Text;

namespace Flashcard.Application.Features.FlashcardSet.Create
{
    public class CreateFlashcarSetCommand:IRequest<Result>
    {
        public int UserID { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public int Language { get; set; }
        public int UserId { get; set; }
    }
}
