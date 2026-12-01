using DashboardApplication.Feature.Get;
using DashboardInfractructure;
using Flashcard.Application.Features.Flashcards.Create;
using Flashcard.Application.Features.Flashcards.Delete;
using Flashcard.Application.Features.Flashcards.GetList;
using Flashcard.Application.Features.Flashcards.Update;
using Flashcard.Application.Features.FlashcardSet.Create;
using Flashcard.Application.Features.FlashcardSet.Delete;
using Flashcard.Application.Features.FlashcardSet.Get;
using Flashcard.Application.Features.FlashcardSet.GetList;
using Flashcard.Application.Features.FlashcardSet.Update;
using Flashcard.Application.Features.FlashcardShare.CreateShare;
using Flashcard.Application.Features.FlashcardShare.NewFolder;
using Flashcard.Infractructure;
using Identity.Application.Features.RefreshToken;
using Identity.Domain.Entities;
using Identity.Infractructure;
using LanguageLearning.Persistence;
using LanguageLearning.Persistence.Persistence;
using Listening.Application.Features.CreateExercise;
using Listening.Infractructure;
using Listening.Infractructure.Options;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.Extensions.FileProviders;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using Speaking.Application.Features.StartConversation;
using Speaking.Infractructure;
using System.Text;
using User.Application;
using User.Application.Features.Login;
using User.Application.Features.Register;
using User.Infractructure;
using Writing.Infratructure;

var builder = WebApplication.CreateBuilder(args);
var _context = new AppDbContext();

//Connect Database
builder.Services.AddDbContext<AppDbContext>(options =>
{
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection"))
    .ConfigureWarnings(warnings =>
               warnings.Ignore(RelationalEventId.PendingModelChangesWarning));
    options.UseQueryTrackingBehavior(QueryTrackingBehavior.NoTracking);
});

// Add services to the container.

builder.Services.AddControllers();
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

builder.Services.AddSwaggerGen();

//Add Dependency Injection
builder.Services.AddIdentityInfrastructure();
builder.Services.AddUserInfrastructure();
builder.Services.AddFlashcardInfrastructure(builder.Configuration);
builder.Services.AddSpeakingInfrastructure(builder.Configuration);
builder.Services.AddListeningInfrastructure(builder.Configuration, builder.Environment.ContentRootPath);
builder.Services.AddLanguageDependency();
builder.Services.DashboardInfrastructure(builder.Configuration);
builder.Services.AddWritingInfrastructure(builder.Configuration);
builder.Services.AddMediatR(cfg =>
{
    cfg.RegisterServicesFromAssembly(typeof(LoginCommand).Assembly);
    cfg.RegisterServicesFromAssembly(typeof(RegisterCommand).Assembly);
    cfg.RegisterServicesFromAssembly(typeof(RefreshTokenCommand).Assembly);
    cfg.RegisterServicesFromAssembly(typeof(CreateFlashcarSetCommand).Assembly);
    cfg.RegisterServicesFromAssembly(typeof(DeleteFlashcardSetCommand).Assembly);
    cfg.RegisterServicesFromAssembly(typeof(GetFlashcardSetQuery).Assembly);
    cfg.RegisterServicesFromAssembly(typeof(GetListFlashcardSetQuery).Assembly);
    cfg.RegisterServicesFromAssembly(typeof(UpdateFlashcardSetCommand).Assembly);
    cfg.RegisterServicesFromAssembly(typeof(CreateFlashcardCommand).Assembly);
    cfg.RegisterServicesFromAssembly(typeof(DeleteFlashcardCommand).Assembly);
    cfg.RegisterServicesFromAssembly(typeof(GetListFlashcardCommand).Assembly);
    cfg.RegisterServicesFromAssembly(typeof(UpdateFlashcardCommand).Assembly);
    cfg.RegisterServicesFromAssembly(typeof(StartConversationCommand).Assembly);
    cfg.RegisterServicesFromAssembly(typeof(FlashcardShareCheckMailCommand).Assembly);
    cfg.RegisterServicesFromAssembly(typeof(FlashcardShareCreateCommand).Assembly);
    cfg.RegisterServicesFromAssembly(typeof(DashboardQuery).Assembly);
    cfg.RegisterServicesFromAssembly(typeof(CreateExerciseCommand).Assembly);
    cfg.RegisterServicesFromAssembly(typeof(Writing.Application.Features.GetSentence.GetSentenceQuery).Assembly);
});


//Read config JWT 
builder.Services.Configure<JwtSettings>(builder.Configuration.GetSection("Jwt"));
var jwtSettings = builder.Configuration.GetSection("Jwt").Get<JwtSettings>();
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidIssuer = jwtSettings.Issuer,

        ValidateAudience = true,
        ValidAudience = jwtSettings.Audience,

        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSettings.SecretKey)),

        ValidateLifetime = true,
        ClockSkew = TimeSpan.Zero
    };
});


var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{

    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors(builder =>
{
    builder.WithOrigins("http://localhost:3000")
    .AllowAnyHeader()
    .AllowAnyMethod()
    .AllowCredentials();
});

app.UseHttpsRedirection();

// Phục vụ file audio của Listening (hỗ trợ Range nên tua được).
var audioOptions = app.Services.GetRequiredService<IOptions<AudioStorageOptions>>().Value;
Directory.CreateDirectory(audioOptions.RootPath);
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new PhysicalFileProvider(audioOptions.RootPath),
    RequestPath = audioOptions.RequestPath
});

app.UseAuthentication();

app.UseAuthorization();

app.MapControllers();

app.Run();
