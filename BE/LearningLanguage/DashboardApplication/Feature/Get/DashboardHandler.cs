using DashboardDomain.IRepositories;
using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Text;

namespace DashboardApplication.Feature.Get
{
    public class DashboardHandler : IRequestHandler<DashboardQuery, ResultBase<DashboardResult>>
    {
        private readonly IDashboardRepositories _dashboardRepositories;
        public DashboardHandler(IDashboardRepositories dashboardRepositories)
        {
            _dashboardRepositories = dashboardRepositories;
        }
        public async Task<ResultBase<DashboardResult>> Handle(DashboardQuery request, CancellationToken cancellationToken)
        {
            try
            {
                if (request.UserId <= 0)
                {
                    return ResultBase<DashboardResult>.Failure(new Error("Invalid user id"));
                }

                var dashboardStatistic = await _dashboardRepositories.GetDashboardStatisticAsync(request.UserId);
                var dashboardResult = new DashboardResult
                {
                    TotalFlashcards = dashboardStatistic.TotalFlashcards,
                    TotalFlashcardSets = dashboardStatistic.TotalFlashcardSets,
                    TotalFlashcardSetsStudied = dashboardStatistic.TotalFlashcardSetsStudied,
                    CurrentStreak = dashboardStatistic.CurrentStreak
                };
                return ResultBase<DashboardResult>.Success(dashboardResult);
            }
            catch (Exception ex)
            {
                return ResultBase<DashboardResult>.Failure(new Error(ex.Message));

            }
        }
    }
}
