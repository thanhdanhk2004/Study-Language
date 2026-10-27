using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Text;
using Flashcard.Domain.Entities;

namespace Flashcard.Application.Features.FlashcardSet.Get
{
    public class GetFlashcardSetQuery:IRequest<ResultBase<GetFlashcardSetResponse>>
    {
        public int FlashcardSetId { get; set; }
        public int UserId { get; set; }
    }
}
