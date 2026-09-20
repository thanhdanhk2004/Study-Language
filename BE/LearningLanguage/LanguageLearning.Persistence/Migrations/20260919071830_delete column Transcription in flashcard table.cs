using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LanguageLearning.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class deletecolumnTranscriptioninflashcardtable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Transcription",
                table: "Flashcard");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Transcription",
                table: "Flashcard",
                type: "character varying(255)",
                maxLength: 255,
                nullable: true);
        }
    }
}
