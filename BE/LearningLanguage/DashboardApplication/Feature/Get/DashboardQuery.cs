using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Text;

namespace DashboardApplication.Feature.Get
{
    public class DashboardQuery : IRequest<ResultBase<DashboardResult>>
    {
        public int UserId { get; set; }
    }
}
