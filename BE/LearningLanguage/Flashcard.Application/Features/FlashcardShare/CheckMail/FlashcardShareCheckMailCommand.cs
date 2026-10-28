using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Text;

namespace Flashcard.Application.Features.FlashcardShare.NewFolder
{
    public class FlashcardShareCheckMailCommand:IRequest<ResultBase<bool>>
    {
        public string emails { get; set; }
    }
}
