using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Text;

namespace Flashcard.Application.Features.FlashcardSet.Update
{
    public class UpdateFlashcardSetCommand: IRequest<Result>
    {
        public int FlashcardSetId { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;   
    }
}
