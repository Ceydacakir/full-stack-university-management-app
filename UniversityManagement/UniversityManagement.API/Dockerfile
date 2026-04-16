FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS base
WORKDIR /app
ENV ASPNETCORE_URLS=http://+:7125
EXPOSE 7125

FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

COPY ["UniversityManagement.API/UniversityManagement.API.csproj", "UniversityManagement.API/"]
COPY ["UniversityManagement.Business/UniversityManagement.Business.csproj", "UniversityManagement.Business/"]
COPY ["UniversityManagement.DataAccess/UniversityManagement.DataAccess.csproj", "UniversityManagement.DataAccess/"]
COPY ["UniversityManagement.DTOs/UniversityManagement.DTOs.csproj", "UniversityManagement.DTOs/"]
COPY ["UniversityManagement.Entities/UniversityManagement.Entities.csproj", "UniversityManagement.Entities/"]

RUN dotnet restore "UniversityManagement.API/UniversityManagement.API.csproj"
COPY . .
WORKDIR "/src/UniversityManagement.API"
RUN dotnet build -c Release -o /app/build

FROM build AS publish
RUN dotnet publish -c Release -o /app/publish

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENV ASPNETCORE_URLS=http://+:7125
ENV ASPNETCORE_ENVIRONMENT=Development 
ENTRYPOINT ["dotnet", "UniversityManagement.API.dll"]