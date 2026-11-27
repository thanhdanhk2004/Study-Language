using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using System;
using System.Collections.Generic;
using System.Text;
using Writing.Domain.Domain;

namespace LanguageLearning.Persistence.Configuration
{
    public class WritingConfiguration : IEntityTypeConfiguration<Writing.Domain.Entities.Writing>
    {
        

       
        public void Configure(EntityTypeBuilder<Writing.Domain.Entities.Writing> builder)
        {
            throw new NotImplementedException();
        }
    }
}
