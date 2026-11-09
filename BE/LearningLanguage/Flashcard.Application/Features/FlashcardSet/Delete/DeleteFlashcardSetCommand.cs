using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Text;

namespace Flashcard.Application.Features.FlashcardSet.Delete
{
    public class DeleteFlashcardSetCommand:IRequest<Result>
    {
        public int FlashcardSetId { get; set; }
        public int UserId { get; set; }

    }
}
