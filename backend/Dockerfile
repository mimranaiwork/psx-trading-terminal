# ---- Build Stage ----
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copy solution and project files first (layer cache)
COPY PSXTradingTerminal.sln .
COPY PSX.Core/PSX.Core.csproj PSX.Core/
COPY PSX.Infrastructure/PSX.Infrastructure.csproj PSX.Infrastructure/
COPY PSX.API/PSX.API.csproj PSX.API/

RUN dotnet restore PSX.API/PSX.API.csproj

# Copy all source
COPY . .

# Publish
RUN dotnet publish PSX.API/PSX.API.csproj -c Release -o /app/publish

# ---- Runtime Stage ----
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app

# Create non-root user
RUN addgroup --system appgroup && adduser --system --ingroup appgroup appuser
USER appuser

COPY --from=build /app/publish .

EXPOSE 5000
ENV ASPNETCORE_URLS=http://+:5000
ENV ASPNETCORE_ENVIRONMENT=Production

ENTRYPOINT ["dotnet", "PSX.API.dll"]
