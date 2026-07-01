# 🚀 FarmAssist - Quick Start with Docker

## Prerequisites
- Docker Desktop installed (https://www.docker.com/products/docker-desktop)
- 4GB RAM minimum
- 5GB free disk space

---

## 🎯 FASTEST WAY TO RUN (3 Steps)

### Windows Users:
```bash
# Step 1: Open Command Prompt in project folder
cd d:\Farm-Assist\FarmAssist

# Step 2: Run the deployment script
docker-run.bat

# Step 3: Select option 1 (Build and Start)
```

### Mac/Linux Users:
```bash
# Step 1: Navigate to project
cd /path/to/FarmAssist

# Step 2: Make script executable
chmod +x deploy.sh

# Step 3: Run deployment
./deploy.sh
```

---

## ⚡ Alternative - Direct Docker Compose

```bash
# Build and start everything
docker-compose up -d --build

# Check status
docker-compose ps

# View logs
docker-compose logs -f
```

---

## 🌐 Access Your Application

Once started, open your browser:

- **Application**: http://localhost:5000
- **Health Check**: http://localhost:5000/health
- **API Docs**: http://localhost:5000

---

## 🎨 What Gets Deployed?

- ✅ **Frontend**: React app with TailwindCSS
- ✅ **Backend**: Flask API with all features
- ✅ **Database**: MongoDB (optional, app works without it)
- ✅ **All Features**: Disease detection, fertilizer recommendation, weather, market prices, etc.

---

## 🛠️ Common Commands

```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down

# View logs (all services)
docker-compose logs -f

# View logs (specific service)
docker-compose logs -f backend

# Restart services
docker-compose restart

# Rebuild from scratch
docker-compose down -v
docker-compose build --no-cache
docker-compose up -d

# Check running containers
docker ps

# Access container shell
docker-compose exec backend /bin/bash
```

---

## 🔧 Troubleshooting

### Port 5000 Already in Use?

**Windows:**
```bash
netstat -ano | findstr :5000
taskkill /PID <process_id> /F
```

**Mac/Linux:**
```bash
lsof -i :5000
kill -9 <process_id>
```

Or change port in `docker-compose.yml`:
```yaml
ports:
  - "8080:5000"  # Use port 8080 instead
```

### Docker Not Running?

Open Docker Desktop and wait for it to start.

### Build Failures?

```bash
# Clear everything and rebuild
docker-compose down -v
docker system prune -a
docker-compose build --no-cache
docker-compose up -d
```

### Out of Memory?

In Docker Desktop:
1. Go to Settings → Resources
2. Increase Memory to at least 4GB
3. Click "Apply & Restart"

---

## 🌍 Deploy to Cloud (Quick)

### Render.com (Easiest)
1. Push code to GitHub
2. Go to https://render.com
3. New → Web Service → Connect Repo
4. Select "Docker" environment
5. Deploy!

### AWS EC2
```bash
# SSH into EC2
ssh -i key.pem ubuntu@your-ip

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Clone and deploy
git clone <your-repo>
cd FarmAssist
docker-compose up -d --build
```

### DigitalOcean
```bash
# Create Docker Droplet
# SSH into it
git clone <your-repo>
cd FarmAssist
docker-compose up -d --build
```

---

## 📊 Check Application Health

```bash
# Check if services are running
docker-compose ps

# Expected output:
# farmassist_app       running
# farmassist_mongodb   running

# Test health endpoint
curl http://localhost:5000/health

# Expected response:
# {"status":"healthy","version":"2.0"}
```

---

## 🎯 Next Steps After Deployment

1. **Create Account**: Go to http://localhost:5000 and sign up
2. **Test Features**: Try disease detection, weather forecast, etc.
3. **Configure API Keys** (Optional): Edit `.env` file for real weather data
4. **Customize**: Modify code and rebuild with `docker-compose up -d --build`

---

## 📝 Environment Variables (Optional)

Create `.env` file:
```env
SECRET_KEY=your-secret-key-here
OPENWEATHER_API_KEY=your-weather-api-key
NEWS_API_KEY=your-news-api-key
```

Without these keys, the app uses mock data (works fine for demo).

---

## 🔥 Production Checklist

Before deploying to production:

- [ ] Change `SECRET_KEY` in `.env`
- [ ] Set up HTTPS/SSL
- [ ] Configure firewall
- [ ] Set up backups
- [ ] Enable monitoring
- [ ] Use strong passwords
- [ ] Configure CORS properly

---

## 📞 Need Help?

- Check `DEPLOYMENT.md` for detailed guide
- Check `README.md` for features
- Open issue on GitHub
- Contact: support@farmassist.com

---

## 🎉 Success Indicators

You're all set when you see:

```bash
✓ Container farmassist_app running
✓ Container farmassist_mongodb running
✓ Health check passing
✓ App accessible at http://localhost:5000
```

**Enjoy FarmAssist! 🌾**
