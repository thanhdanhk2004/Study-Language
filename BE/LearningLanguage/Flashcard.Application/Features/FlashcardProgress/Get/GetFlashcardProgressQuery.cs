using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Text;

namespace Flashcard.Application.Features.FlashcardProgress.Get
{
    public class GetFlashcardProgressQuery:IRequest<ResultBase<GetFlashcardProgressQueryResponse>>
    {
        public int FlashcardSetId { get; set; }
    }
}
