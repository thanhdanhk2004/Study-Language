using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Text;

namespace Flashcard.Application.Features.Flashcards.Get
{
    public class GetFlashcardQuery : IRequest<ResultBase<GetFlashcardResponse>>
    {
        public int FlashcardId { get; set; }
        public int UserId { get; set; }
    }
}
