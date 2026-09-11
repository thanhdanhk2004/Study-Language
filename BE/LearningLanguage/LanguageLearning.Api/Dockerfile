# See https://aka.ms/customizecontainer to learn how to customize your debug container and how Visual Studio uses this Dockerfile to build your images for faster debugging.

# This stage is used when running from VS in fast mode (Default for Debug configuration)
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS base
USER $APP_UID
WORKDIR /app
EXPOSE 8080
EXPOSE 8081


# This stage is used to build the service project
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
ARG BUILD_CONFIGURATION=Release
WORKDIR /src
COPY ["LanguageLearning.Api/LanguageLearning.Api.csproj", "LanguageLearning.Api/"]
COPY ["Flashcard.Application/Flashcard.Application.csproj", "Flashcard.Application/"]
COPY ["Flashcard.Domain/Flashcard.Domain.csproj", "Flashcard.Domain/"]
COPY ["SharedKernel/SharedKernel.csproj", "SharedKernel/"]
COPY ["Flashcard.Infractructure/Flashcard.Infractructure.csproj", "Flashcard.Infractructure/"]
COPY ["LanguageLearning.Persistence/LanguageLearning.Persistence.csproj", "LanguageLearning.Persistence/"]
COPY ["Identity.Domain/Identity.Domain.csproj", "Identity.Domain/"]
COPY ["User.Domain/User.Domain.csproj", "User.Domain/"]
COPY ["Identity.Infractructure/Identity.Infractructure.csproj", "Identity.Infractructure/"]
COPY ["Identity.Application/Identity.Application.csproj", "Identity.Application/"]
COPY ["User.Application/User.Application.csproj", "User.Application/"]
COPY ["User.Infractructure/User.Infractructure.csproj", "User.Infractructure/"]
RUN dotnet restore "./LanguageLearning.Api/LanguageLearning.Api.csproj"
COPY . .
WORKDIR "/src/LanguageLearning.Api"
RUN dotnet build "./LanguageLearning.Api.csproj" -c $BUILD_CONFIGURATION -o /app/build

# This stage is used to publish the service project to be copied to the final stage
FROM build AS publish
ARG BUILD_CONFIGURATION=Release
RUN dotnet publish "./LanguageLearning.Api.csproj" -c $BUILD_CONFIGURATION -o /app/publish /p:UseAppHost=false

# This stage is used in production or when running from VS in regular mode (Default when not using the Debug configuration)
FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "LanguageLearning.Api.dll"]