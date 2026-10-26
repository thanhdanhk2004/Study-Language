using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LanguageLearning.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddUserIdToFlashcardProgress : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_FlashcardProgress_FlashcardId",
                table: "FlashcardProgress");

            migrationBuilder.AddColumn<int>(
                name: "UserId",
                table: "FlashcardProgress",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            // Existing progress belonged to the set owner, the only user who could study a set before sharing.
            migrationBuilder.Sql("""
                UPDATE "FlashcardProgress" AS fp
                SET "UserId" = fs."UserId"
                FROM "Flashcard" AS f
                JOIN "FlashcardSet" AS fs ON fs."FlashcardSetId" = f."FlashcardSetId"
                WHERE f."FlashcardId" = fp."FlashcardId";
                """);

            migrationBuilder.CreateIndex(
                name: "IX_FlashcardProgress_FlashcardId_UserId",
                table: "FlashcardProgress",
                columns: new[] { "FlashcardId", "UserId" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_FlashcardProgress_FlashcardId_UserId",
                table: "FlashcardProgress");

            // Only one row per flashcard fits the old unique index, so keep the set owner's progress.
            migrationBuilder.Sql("""
                DELETE FROM "FlashcardProgress" AS fp
                USING "Flashcard" AS f
                JOIN "FlashcardSet" AS fs ON fs."FlashcardSetId" = f."FlashcardSetId"
                WHERE f."FlashcardId" = fp."FlashcardId" AND fp."UserId" <> fs."UserId";
                """);

            migrationBuilder.DropColumn(
                name: "UserId",
                table: "FlashcardProgress");

            migrationBuilder.CreateIndex(
                name: "IX_FlashcardProgress_FlashcardId",
                table: "FlashcardProgress",
                column: "FlashcardId",
                unique: true);
        }
    }
}
