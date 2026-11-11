using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;

namespace LanguageLearning.Persistence.Configuration
{
    public class StudyActivityConfiguration : IEntityTypeConfiguration<DashboardDomain.Entities.StudyActivity>
    {
        public void Configure(Microsoft.EntityFrameworkCore.Metadata.Builders.EntityTypeBuilder<DashboardDomain.Entities.StudyActivity> builder)
        {
            builder.ToTable("StudyActivities");
            builder.HasKey(sa => sa.StudyActivityId);
            builder.Property(sa => sa.UserId).IsRequired();
            builder.Property(sa => sa.Date).IsRequired();
            builder.Property(sa => sa.TotalFlashcards).IsRequired();
        }
    }

}
