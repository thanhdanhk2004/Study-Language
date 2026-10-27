using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace LanguageLearning.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class removecolumntokeninFlashcardSetSharetable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "TokenHash",
                table: "FlashcardSetShare");

            migrationBuilder.AlterColumn<string>(
                name: "Message",
                table: "FlashcardSetShare",
                type: "character varying(500)",
                maxLength: 500,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "text");

            migrationBuilder.InsertData(
                table: "SharePermission",
                columns: new[] { "SharePermissionId", "PermissionName" },
                values: new object[,]
                {
                    { 1, "Viewer" },
                    { 2, "Writer" },
                    { 3, "Admin" }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "SharePermission",
                keyColumn: "SharePermissionId",
                keyValue: 1);

            migrationBuilder.DeleteData(
                table: "SharePermission",
                keyColumn: "SharePermissionId",
                keyValue: 2);

            migrationBuilder.DeleteData(
                table: "SharePermission",
                keyColumn: "SharePermissionId",
                keyValue: 3);

            migrationBuilder.AlterColumn<string>(
                name: "Message",
                table: "FlashcardSetShare",
                type: "text",
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "character varying(500)",
                oldMaxLength: 500,
                oldNullable: true);

            migrationBuilder.AddColumn<string>(
                name: "TokenHash",
                table: "FlashcardSetShare",
                type: "text",
                nullable: false,
                defaultValue: "");
        }
    }
}
