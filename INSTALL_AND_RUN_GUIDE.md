# PSX Hedge Fund Trading Terminal
## Complete Installation, Run & Deployment Guide

---

## 📁 Project Structure

```
psx-trading-terminal/
├── web-app/              ← React web app (Vite + TailwindCSS)
├── mobile-app/           ← React Native Expo (iOS & Android)
├── backend/              ← .NET 8 Core REST API + SignalR
│   ├── PSX.API/          ← Web API project
│   ├── PSX.Core/         ← Domain models & interfaces
│   └── PSX.Infrastructure/ ← EF Core + DB
└── ai-service/           ← Python FastAPI AI microservice
```

---

## ✅ Prerequisites

| Tool | Minimum Version | Install |
|------|----------------|---------|
| Node.js | 20 LTS | https://nodejs.org |
| npm | 10+ | Bundled with Node |
| .NET SDK | 8.0 | https://dotnet.microsoft.com/download |
| Python | 3.11+ | https://python.org |
| Git | 2.x | https://git-scm.com |
| SQL Server | 2019+ OR LocalDB | https://aka.ms/sqllocaldb |
| Expo CLI | Latest | `npm install -g expo-cli` |
| EAS CLI | Latest | `npm install -g eas-cli` |

---

## 1️⃣ Web App (React)

### Install & Run (Development)

```bash
cd web-app
npm install
npm run dev
# → Opens at http://localhost:3000
```

### Build (Production)

```bash
npm run build        # Outputs to dist/
npm run preview      # Preview prod build locally
```

### Deploy to Nginx

```bash
# Build first
npm run build

# Copy to nginx root
sudo cp -r dist/* /var/www/html/psx-terminal/

# Nginx config (create /etc/nginx/sites-available/psx-terminal)
server {
    listen 80;
    server_name your-domain.com;
    root /var/www/html/psx-terminal;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://localhost:5000/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection keep-alive;
    }

    location /hubs/ {
        proxy_pass http://localhost:5000/hubs/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}

sudo nginx -t && sudo systemctl reload nginx
```

### Deploy to Vercel

```bash
npm install -g vercel
vercel login
vercel --prod
```

### Environment Variables (web-app/.env)

```env
VITE_API_BASE_URL=http://localhost:5000
VITE_SIGNALR_URL=http://localhost:5000/hubs/trading
```

---

## 2️⃣ Mobile App (React Native Expo)

### Install Dependencies

```bash
cd mobile-app
npm install
```

### Run on Development (Expo Go)

```bash
# Install Expo Go on your phone (App Store / Google Play)
npx expo start

# Then scan QR code with your phone camera (iOS) or Expo Go app (Android)
```

### Run on Emulator

```bash
# Android emulator (requires Android Studio + AVD)
npx expo start --android

# iOS simulator (requires Xcode on macOS)
npx expo start --ios
```

### Build for Production (EAS Build)

```bash
# Login to Expo
eas login

# Configure project (first time only)
eas build:configure

# Build Android APK/AAB
eas build -p android --profile production

# Build iOS IPA
eas build -p ios --profile production
```

### eas.json (add to mobile-app/)

```json
{
  "cli": { "version": ">= 7.0.0" },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal"
    },
    "production": {}
  },
  "submit": {
    "production": {}
  }
}
```

### Submit to App Stores

```bash
# Google Play Store
eas submit -p android

# Apple App Store
eas submit -p ios
```

### Update API URL for Production (mobile-app/src/services/api.js)

```js
const API_BASE = __DEV__
  ? 'http://192.168.1.X:5000'   // ← Your local IP for dev
  : 'https://api.your-domain.com'; // ← Production URL
```

---

## 3️⃣ Backend (.NET Core API)

### Setup Database

```bash
# Option A: SQL Server LocalDB (Windows dev)
# Connection string in appsettings.json is pre-configured for LocalDB

# Option B: SQL Server Express
# Update appsettings.json:
# "DefaultConnection": "Server=localhost\\SQLEXPRESS;Database=PSXTradingDB;Trusted_Connection=True;TrustServerCertificate=True;"

# Option C: Docker SQL Server
docker run -e "ACCEPT_EULA=Y" -e "MSSQL_SA_PASSWORD=YourStrong@Passw0rd" \
  -p 1433:1433 --name psx-sql \
  -d mcr.microsoft.com/mssql/server:2022-latest

# Update connection string:
# "Server=localhost,1433;Database=PSXTradingDB;User=sa;Password=YourStrong@Passw0rd;TrustServerCertificate=True;"
```

### Install & Run

```bash
cd backend

# Restore packages
dotnet restore

# Apply database migrations
cd PSX.API
dotnet ef migrations add InitialCreate --project ../PSX.Infrastructure --startup-project .
dotnet ef database update --project ../PSX.Infrastructure --startup-project .

# Run the API
dotnet run
# → API at http://localhost:5000
# → Swagger at http://localhost:5000/swagger
# → SignalR at ws://localhost:5000/hubs/trading
```

### Install EF Core Tools (if needed)

```bash
dotnet tool install --global dotnet-ef
```

### Build for Production

```bash
cd backend/PSX.API
dotnet publish -c Release -o ./publish

# Run published version
cd publish
dotnet PSX.API.dll
```

### Deploy with systemd (Linux)

```bash
# Create service file: /etc/systemd/system/psx-api.service
[Unit]
Description=PSX Trading Terminal API
After=network.target

[Service]
WorkingDirectory=/opt/psx-api
ExecStart=/usr/bin/dotnet /opt/psx-api/PSX.API.dll
Restart=always
RestartSec=10
SyslogIdentifier=psx-api
User=www-data
Environment=ASPNETCORE_ENVIRONMENT=Production
Environment=ASPNETCORE_URLS=http://0.0.0.0:5000

[Install]
WantedBy=multi-user.target

# Enable and start
sudo systemctl daemon-reload
sudo systemctl enable psx-api
sudo systemctl start psx-api
sudo systemctl status psx-api
```

### Deploy with Docker

```dockerfile
# backend/Dockerfile
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY . .
RUN dotnet restore PSX.API/PSX.API.csproj
RUN dotnet publish PSX.API/PSX.API.csproj -c Release -o /app

FROM mcr.microsoft.com/dotnet/aspnet:8.0
WORKDIR /app
COPY --from=build /app .
EXPOSE 5000
ENTRYPOINT ["dotnet", "PSX.API.dll"]
```

```bash
docker build -t psx-api ./backend
docker run -p 5000:5000 \
  -e "ConnectionStrings__DefaultConnection=Server=host.docker.internal;..." \
  psx-api
```

### Configuration (appsettings.Production.json)

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=YOUR_SERVER;Database=PSXTradingDB;User=sa;Password=YOUR_PASS;TrustServerCertificate=True;"
  },
  "Jwt": {
    "Key": "YOUR_VERY_LONG_RANDOM_SECRET_KEY_AT_LEAST_32_CHARS",
    "Issuer": "PSXTerminal",
    "Audience": "PSXTraders",
    "ExpiryMinutes": "480"
  },
  "AIService": {
    "BaseUrl": "http://localhost:8000"
  }
}
```

---

## 4️⃣ AI Service (Python FastAPI)

### Setup Python Environment

```bash
cd ai-service

# Create virtual environment
python -m venv venv

# Activate
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### Run (Development)

```bash
# Copy env file
cp .env.example .env

# Start server
uvicorn main:app --reload --host 0.0.0.0 --port 8000

# → API at http://localhost:8000
# → Swagger docs at http://localhost:8000/docs
# → ReDoc at http://localhost:8000/redoc
```

### Key Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /health | Service health |
| GET | /signal/{symbol} | Signal for one stock |
| GET | /signals | All watchlist signals |
| POST | /signals/batch | Batch signals |
| GET | /indicators/{symbol} | Raw technical indicators |
| GET | /backtest/{symbol} | Quick backtest |
| GET | /models/status | Model status |

### Deploy with Gunicorn (Production)

```bash
pip install gunicorn

gunicorn main:app \
  --workers 4 \
  --worker-class uvicorn.workers.UvicornWorker \
  --bind 0.0.0.0:8000 \
  --timeout 120 \
  --log-level info
```

### Deploy with Docker

```dockerfile
# ai-service/Dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

```bash
docker build -t psx-ai ./ai-service
docker run -p 8000:8000 psx-ai
```

### Deploy with systemd (Linux)

```bash
# /etc/systemd/system/psx-ai.service
[Unit]
Description=PSX AI Signal Service
After=network.target

[Service]
WorkingDirectory=/opt/psx-ai
ExecStart=/opt/psx-ai/venv/bin/uvicorn main:app --host 0.0.0.0 --port 8000 --workers 2
Restart=always
User=www-data

[Install]
WantedBy=multi-user.target
```

---

## 5️⃣ Docker Compose (Full Stack)

Create `docker-compose.yml` in the project root:

```yaml
version: '3.9'

services:
  sql-server:
    image: mcr.microsoft.com/mssql/server:2022-latest
    environment:
      ACCEPT_EULA: "Y"
      MSSQL_SA_PASSWORD: "PSX_Trading@2024"
    ports: ["1433:1433"]
    volumes: [sql-data:/var/opt/mssql]

  redis:
    image: redis:7-alpine
    ports: ["6379:6379"]

  backend:
    build: ./backend
    ports: ["5000:5000"]
    environment:
      - ASPNETCORE_ENVIRONMENT=Production
      - ConnectionStrings__DefaultConnection=Server=sql-server;Database=PSXTradingDB;User=sa;Password=PSX_Trading@2024;TrustServerCertificate=True;
      - AIService__BaseUrl=http://ai-service:8000
    depends_on: [sql-server, redis]

  ai-service:
    build: ./ai-service
    ports: ["8000:8000"]
    depends_on: [redis]

  web-app:
    build: ./web-app
    ports: ["3000:80"]
    environment:
      - VITE_API_BASE_URL=http://backend:5000
    depends_on: [backend]

volumes:
  sql-data:
```

```bash
# Start everything
docker-compose up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

---

## 🔐 Security Checklist (Production)

- [ ] Change JWT secret key in appsettings.json (min 32 chars)
- [ ] Use HTTPS (TLS/SSL) everywhere — Let's Encrypt (Certbot)
- [ ] Set strong SQL Server passwords
- [ ] Enable CORS whitelist (specific domains only)
- [ ] Enable rate limiting on API endpoints
- [ ] Store secrets in environment variables (never in code)
- [ ] Enable authentication on AI service endpoints
- [ ] Set up firewall rules (only expose 80/443 publicly)

---

## 🌐 Accessing the Apps

| Service | URL | Notes |
|---------|-----|-------|
| Web App | http://localhost:3000 | React Trading Terminal |
| API | http://localhost:5000 | .NET REST API |
| Swagger | http://localhost:5000/swagger | API Documentation |
| AI Service | http://localhost:8000 | FastAPI |
| AI Docs | http://localhost:8000/docs | Swagger UI |
| SignalR Hub | ws://localhost:5000/hubs/trading | Real-time feed |

---

## 🧪 Testing the Stack

```bash
# Test API health
curl http://localhost:5000/api/health

# Test AI signal
curl http://localhost:8000/signal/OGDC

# Test auth
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"trader1","password":"any"}'

# Use the token for protected endpoints
curl http://localhost:5000/api/market/stocks \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## 🚀 Recommended Cloud Deployment

| Service | Recommended Platform | Cost |
|---------|----------------------|------|
| Web App | Vercel / Netlify | Free tier |
| .NET API | Azure App Service / Railway | ~$5-15/mo |
| AI Service | Railway / Render / EC2 | ~$5-20/mo |
| Database | Azure SQL / PlanetScale | ~$5-15/mo |
| Redis | Upstash | Free tier |

---

## 📞 Troubleshooting

**CORS errors**: Ensure API `WithOrigins` includes your web app URL.

**SignalR disconnect**: Check WebSocket proxy is configured in Nginx.

**EF Migrations fail**: Ensure SQL Server is running and connection string is correct.

**Expo build fails**: Run `expo doctor` to check environment compatibility.

**Python import errors**: Ensure virtual environment is activated: `source venv/bin/activate`.

**Port conflicts**: Change ports in respective config files and update proxy settings.
