using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LanguageLearning.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddListeningTables : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "ListeningExercises",
                columns: table => new
                {
                    ExerciseId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    UserId = table.Column<int>(type: "int", nullable: false),
                    Title = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    LanguageCode = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                    FileHash = table.Column<string>(type: "nvarchar(64)", maxLength: 64, nullable: false),
                    DurationSeconds = table.Column<int>(type: "int", nullable: false),
                    BlankRatio = table.Column<int>(type: "int", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false, defaultValueSql: "SYSUTCDATETIME()"),
                    AudioUrl = table.Column<string>(type: "nvarchar(max)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ListeningExercises", x => x.ExerciseId);
                });

            migrationBuilder.CreateTable(
                name: "ListeningUsages",
                columns: table => new
                {
                    UsageId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    UserId = table.Column<int>(type: "int", nullable: false),
                    Date = table.Column<DateTime>(type: "datetime2", nullable: false, defaultValueSql: "SYSUTCDATETIME()"),
                    TotalFile = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ListeningUsages", x => x.UsageId);
                });

            migrationBuilder.CreateTable(
                name: "ListeningAttempts",
                columns: table => new
                {
                    AttemptId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    UserId = table.Column<int>(type: "int", nullable: false),
                    Score = table.Column<int>(type: "int", nullable: false),
                    TotalBlanks = table.Column<int>(type: "int", nullable: false),
                    AttemptedFinishAt = table.Column<DateTime>(type: "datetime2", nullable: false, defaultValueSql: "SYSUTCDATETIME()"),
                    ExerciseId = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ListeningAttempts", x => x.AttemptId);
                    table.ForeignKey(
                        name: "FK_ListeningAttempts_ListeningExercises_ExerciseId",
                        column: x => x.ExerciseId,
                        principalTable: "ListeningExercises",
                        principalColumn: "ExerciseId",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ListeningSentences",
                columns: table => new
                {
                    SentenceId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Text = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    OrderNo = table.Column<int>(type: "int", nullable: false),
                    StartTime = table.Column<double>(type: "float", nullable: false),
                    EndTime = table.Column<double>(type: "float", nullable: false),
                    ExerciseId = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ListeningSentences", x => x.SentenceId);
                    table.ForeignKey(
                        name: "FK_ListeningSentences_ListeningExercises_ExerciseId",
                        column: x => x.ExerciseId,
                        principalTable: "ListeningExercises",
                        principalColumn: "ExerciseId",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ListeningBlanks",
                columns: table => new
                {
                    BlankId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    WordIndex = table.Column<int>(type: "int", nullable: false),
                    Answer = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    SentenceId = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ListeningBlanks", x => x.BlankId);
                    table.ForeignKey(
                        name: "FK_ListeningBlanks_ListeningSentences_SentenceId",
                        column: x => x.SentenceId,
                        principalTable: "ListeningSentences",
                        principalColumn: "SentenceId",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_ListeningAttempts_ExerciseId",
                table: "ListeningAttempts",
                column: "ExerciseId");

            migrationBuilder.CreateIndex(
                name: "IX_ListeningBlanks_SentenceId_WordIndex",
                table: "ListeningBlanks",
                columns: new[] { "SentenceId", "WordIndex" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_ListeningExercises_FileHash",
                table: "ListeningExercises",
                column: "FileHash");

            migrationBuilder.CreateIndex(
                name: "IX_ListeningSentences_ExerciseId_OrderNo",
                table: "ListeningSentences",
                columns: new[] { "ExerciseId", "OrderNo" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ListeningAttempts");

            migrationBuilder.DropTable(
                name: "ListeningBlanks");

            migrationBuilder.DropTable(
                name: "ListeningUsages");

            migrationBuilder.DropTable(
                name: "ListeningSentences");

            migrationBuilder.DropTable(
                name: "ListeningExercises");
        }
    }
}
