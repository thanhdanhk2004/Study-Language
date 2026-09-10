using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LanguageLearning.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class addcolumncreatedateandupdatedateforflashcardtable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "transcription",
                table: "Flashcard",
                newName: "Transcription");

            migrationBuilder.AddColumn<DateTime>(
                name: "CreatedDate",
                table: "Flashcard",
                type: "timestamp with time zone",
                nullable: false,
                defaultValueSql: "NOW()");

            migrationBuilder.AddColumn<DateTime>(
                name: "UpdatedDate",
                table: "Flashcard",
                type: "timestamp with time zone",
                nullable: false,
                defaultValueSql: "NOW()");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CreatedDate",
                table: "Flashcard");

            migrationBuilder.DropColumn(
                name: "UpdatedDate",
                table: "Flashcard");

            migrationBuilder.RenameColumn(
                name: "Transcription",
                table: "Flashcard",
                newName: "transcription");
        }
    }
}
