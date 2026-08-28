using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Text;

namespace Flashcard.Application.Features.FlashcardSet.GetList
{
    public class GetListFlashcardSetQuery : IRequest<ResultBase<List<Flashcard.Domain.Entities.FlashcardSet>>>
    {
        public int UserID { get; set; }
    }
}
