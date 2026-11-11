using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Text;

namespace DashboardApplication.Feature.Get
{
    public class DashboardHandler : IRequestHandler<DashboardQuery, ResultBase<DashboardResult>>
    {
        public Task<ResultBase<DashboardResult>> Handle(DashboardQuery request, CancellationToken cancellationToken)
        {
            throw new NotImplementedException();
        }
    }
}
