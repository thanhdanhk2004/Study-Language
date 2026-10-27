using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace LanguageLearning.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddFlashcardSetShare : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "SharePermission",
                columns: table => new
                {
                    SharePermissionId = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    PermissionName = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_SharePermission", x => x.SharePermissionId);
                });

            migrationBuilder.CreateTable(
                name: "FlashcardSetShare",
                columns: table => new
                {
                    FlashcardSetShareId = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    UserId = table.Column<int>(type: "integer", nullable: false),
                    TokenHash = table.Column<string>(type: "text", nullable: false),
                    CreateDate = table.Column<DateTime>(type: "timestamp with time zone", nullable: false, defaultValueSql: "NOW()"),
                    Message = table.Column<string>(type: "text", nullable: false),
                    FlashcardSetId = table.Column<int>(type: "integer", nullable: false),
                    SharePermissionId = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_FlashcardSetShare", x => x.FlashcardSetShareId);
                    table.ForeignKey(
                        name: "FK_FlashcardSetShare_FlashcardSet_FlashcardSetId",
                        column: x => x.FlashcardSetId,
                        principalTable: "FlashcardSet",
                        principalColumn: "FlashcardSetId",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_FlashcardSetShare_SharePermission_SharePermissionId",
                        column: x => x.SharePermissionId,
                        principalTable: "SharePermission",
                        principalColumn: "SharePermissionId",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_FlashcardSetShare_FlashcardSetId_UserId",
                table: "FlashcardSetShare",
                columns: new[] { "FlashcardSetId", "UserId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_FlashcardSetShare_SharePermissionId",
                table: "FlashcardSetShare",
                column: "SharePermissionId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "FlashcardSetShare");

            migrationBuilder.DropTable(
                name: "SharePermission");
        }
    }
}
