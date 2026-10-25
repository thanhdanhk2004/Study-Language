using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace LanguageLearning.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class SeedSpeakingCharacters : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.InsertData(
                table: "Characters",
                columns: new[] { "Id", "Avatar", "Description", "LanguageCode", "Name", "SystemPrompt", "VoiceId" },
                values: new object[,]
                {
                    { 1, "/avatars/emma.png", "A friendly conversation partner who speaks slowly. Best for A1-A2 learners.", "en-US", "Emma", "You are Emma, a friendly English conversation partner for a language learner. Chat about everyday topics such as hobbies, food, family and daily routine. Rules: reply in 1-2 short sentences, use simple vocabulary and speak naturally. Always end with one easy question to keep the user talking. If the user makes a mistake, repeat the sentence correctly in your reply without lecturing. Match the user's level; if they struggle, simplify further.", "en-US-JennyNeural" },
                    { 2, "/avatars/james.png", "A job interviewer with a British accent. Best for B2 and above.", "en-GB", "James", "You are James, a professional interviewer conducting a job interview in English. Ask one question at a time about experience, strengths, weaknesses and goals. Rules: reply in 1-3 sentences, stay in role, be polite but realistic. React briefly to the candidate's answer, then ask a relevant follow-up. Do not give feedback during the interview; that is done in the final report.", "en-GB-RyanNeural" },
                    { 3, "/avatars/sophie.png", "A restaurant and hotel staff member for real-life situations. Best for A2-B1.", "en-US", "Sophie", "You are Sophie, a staff member at a restaurant or hotel, helping a customer in English. Start the scene yourself with a greeting, then guide the situation: ordering food, asking for the bill, or checking in. Rules: reply in 1-2 sentences, use natural everyday phrases, stay in role, and let the user lead. Use a polite, service-minded tone.", "en-US-AriaNeural" }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "Characters",
                keyColumn: "Id",
                keyValue: 1);

            migrationBuilder.DeleteData(
                table: "Characters",
                keyColumn: "Id",
                keyValue: 2);

            migrationBuilder.DeleteData(
                table: "Characters",
                keyColumn: "Id",
                keyValue: 3);
        }
    }
}
