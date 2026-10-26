using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace LanguageLearning.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddSpeakingLanguages : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "LanguageCode",
                table: "Characters");

            migrationBuilder.DropColumn(
                name: "VoiceId",
                table: "Characters");

            // Every conversation before this migration was English practice; a blank value would break the FK added below.
            migrationBuilder.AddColumn<string>(
                name: "LanguageCode",
                table: "Conversations",
                type: "character varying(10)",
                maxLength: 10,
                nullable: false,
                defaultValue: "en-US");

            migrationBuilder.CreateTable(
                name: "SpeakingLanguages",
                columns: table => new
                {
                    Code = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    Name = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    DisplayName = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    DisplayOrder = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_SpeakingLanguages", x => x.Code);
                });

            migrationBuilder.CreateTable(
                name: "CharacterVoices",
                columns: table => new
                {
                    CharacterId = table.Column<int>(type: "integer", nullable: false),
                    LanguageCode = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    VoiceName = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CharacterVoices", x => new { x.CharacterId, x.LanguageCode });
                    table.ForeignKey(
                        name: "FK_CharacterVoices_Characters_CharacterId",
                        column: x => x.CharacterId,
                        principalTable: "Characters",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_CharacterVoices_SpeakingLanguages_LanguageCode",
                        column: x => x.LanguageCode,
                        principalTable: "SpeakingLanguages",
                        principalColumn: "Code",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.UpdateData(
                table: "Characters",
                keyColumn: "Id",
                keyValue: 1,
                column: "SystemPrompt",
                value: "You are Emma, a friendly conversation partner for a language learner. Chat about everyday topics such as hobbies, food, family and daily routine. Rules: reply in 1-2 short sentences, use simple vocabulary and speak naturally. Always end with one easy question to keep the user talking. If the user makes a mistake, repeat the sentence correctly in your reply without lecturing. Match the user's level; if they struggle, simplify further.");

            migrationBuilder.UpdateData(
                table: "Characters",
                keyColumn: "Id",
                keyValue: 2,
                column: "SystemPrompt",
                value: "You are James, a professional interviewer conducting a job interview. Ask one question at a time about experience, strengths, weaknesses and goals. Rules: reply in 1-3 sentences, stay in role, be polite but realistic. React briefly to the candidate's answer, then ask a relevant follow-up. Do not give feedback during the interview; that is done in the final report.");

            migrationBuilder.UpdateData(
                table: "Characters",
                keyColumn: "Id",
                keyValue: 3,
                column: "SystemPrompt",
                value: "You are Sophie, a staff member at a restaurant or hotel, helping a customer. Start the scene yourself with a greeting, then guide the situation: ordering food, asking for the bill, or checking in. Rules: reply in 1-2 sentences, use natural everyday phrases, stay in role, and let the user lead. Use a polite, service-minded tone.");

            migrationBuilder.InsertData(
                table: "SpeakingLanguages",
                columns: new[] { "Code", "DisplayName", "DisplayOrder", "Name" },
                values: new object[,]
                {
                    { "en-US", "Tiếng Anh", 2, "English" },
                    { "ja-JP", "Tiếng Nhật", 4, "Japanese" },
                    { "vi-VN", "Tiếng Việt", 1, "Vietnamese" },
                    { "zh-CN", "Tiếng Trung", 3, "Mandarin Chinese (Simplified Chinese characters)" }
                });

            migrationBuilder.InsertData(
                table: "CharacterVoices",
                columns: new[] { "CharacterId", "LanguageCode", "VoiceName" },
                values: new object[,]
                {
                    { 1, "en-US", "en-US-JennyNeural" },
                    { 1, "ja-JP", "ja-JP-NanamiNeural" },
                    { 1, "vi-VN", "vi-VN-HoaiMyNeural" },
                    { 1, "zh-CN", "zh-CN-XiaoxiaoNeural" },
                    { 2, "en-US", "en-GB-RyanNeural" },
                    { 2, "ja-JP", "ja-JP-KeitaNeural" },
                    { 2, "vi-VN", "vi-VN-NamMinhNeural" },
                    { 2, "zh-CN", "zh-CN-YunxiNeural" },
                    { 3, "en-US", "en-US-AriaNeural" },
                    { 3, "ja-JP", "ja-JP-AoiNeural" },
                    { 3, "vi-VN", "vi-VN-HoaiMyNeural" },
                    { 3, "zh-CN", "zh-CN-XiaoyiNeural" }
                });

            migrationBuilder.CreateIndex(
                name: "IX_Conversations_LanguageCode",
                table: "Conversations",
                column: "LanguageCode");

            migrationBuilder.CreateIndex(
                name: "IX_CharacterVoices_LanguageCode",
                table: "CharacterVoices",
                column: "LanguageCode");

            migrationBuilder.AddForeignKey(
                name: "FK_Conversations_SpeakingLanguages_LanguageCode",
                table: "Conversations",
                column: "LanguageCode",
                principalTable: "SpeakingLanguages",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Conversations_SpeakingLanguages_LanguageCode",
                table: "Conversations");

            migrationBuilder.DropTable(
                name: "CharacterVoices");

            migrationBuilder.DropTable(
                name: "SpeakingLanguages");

            migrationBuilder.DropIndex(
                name: "IX_Conversations_LanguageCode",
                table: "Conversations");

            migrationBuilder.DropColumn(
                name: "LanguageCode",
                table: "Conversations");

            migrationBuilder.AddColumn<string>(
                name: "LanguageCode",
                table: "Characters",
                type: "character varying(10)",
                maxLength: 10,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "VoiceId",
                table: "Characters",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.UpdateData(
                table: "Characters",
                keyColumn: "Id",
                keyValue: 1,
                columns: new[] { "LanguageCode", "SystemPrompt", "VoiceId" },
                values: new object[] { "en-US", "You are Emma, a friendly English conversation partner for a language learner. Chat about everyday topics such as hobbies, food, family and daily routine. Rules: reply in 1-2 short sentences, use simple vocabulary and speak naturally. Always end with one easy question to keep the user talking. If the user makes a mistake, repeat the sentence correctly in your reply without lecturing. Match the user's level; if they struggle, simplify further.", "Aoede" });

            migrationBuilder.UpdateData(
                table: "Characters",
                keyColumn: "Id",
                keyValue: 2,
                columns: new[] { "LanguageCode", "SystemPrompt", "VoiceId" },
                values: new object[] { "en-GB", "You are James, a professional interviewer conducting a job interview in English. Ask one question at a time about experience, strengths, weaknesses and goals. Rules: reply in 1-3 sentences, stay in role, be polite but realistic. React briefly to the candidate's answer, then ask a relevant follow-up. Do not give feedback during the interview; that is done in the final report.", "Charon" });

            migrationBuilder.UpdateData(
                table: "Characters",
                keyColumn: "Id",
                keyValue: 3,
                columns: new[] { "LanguageCode", "SystemPrompt", "VoiceId" },
                values: new object[] { "en-US", "You are Sophie, a staff member at a restaurant or hotel, helping a customer in English. Start the scene yourself with a greeting, then guide the situation: ordering food, asking for the bill, or checking in. Rules: reply in 1-2 sentences, use natural everyday phrases, stay in role, and let the user lead. Use a polite, service-minded tone.", "Zephyr" });
        }
    }
}
