using DashboardDomain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace DashboardDomain.IRepositories
{
    public interface IDashboardRepositories
    {
        Task<StudyActivity> GetStudyActivityAsync(int userId);
        Task<DashboardStatistic> GetDashboardStatisticAsync(int userId);
    }
}
