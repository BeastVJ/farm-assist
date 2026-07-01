# 🚀 FarmAssist Docker Deployment Guide

Complete guide to deploy FarmAssist using Docker on any platform.

---

## 📋 Prerequisites

Before deploying, ensure you have:

- **Docker Desktop** (Windows/Mac) or **Docker Engine** (Linux)
  - Download: https://www.docker.com/products/docker-desktop
- **Docker Compose** (usually included with Docker Desktop)
- **At least 4GB RAM** available for Docker
- **5GB free disk space** for images and volumes

---

## 🎯 Quick Start (Easiest Method)

### Windows Users:

```bash
# Simply run the batch script
docker-run.bat
```

Then select option **1** to build and start.

### Mac/Linux Users:

```bash
# Build and start all services
docker-compose up -d --build

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

---

## 🔧 Detailed Setup

### Step 1: Configure Environment Variables (Optional)

Create a `.env` file in the project root:

```bash
# Copy the example file
cp .env.example .env

# Edit with your values
notepad .env  # Windows
nano .env     # Linux/Mac
```

**Important Variables:**
```env
SECRET_KEY=your-super-secret-key-change-this
OPENWEATHER_API_KEY=your-api-key-here  # Optional
NEWS_API_KEY=your-news-api-key         # Optional
```

### Step 2: Build the Docker Image

```bash
# Build without cache (recommended first time)
docker-compose build --no-cache

# Or build with cache
docker-compose build
```

### Step 3: Start Services

```bash
# Start in detached mode (background)
docker-compose up -d

# Or start with logs visible
docker-compose up
```

### Step 4: Verify Deployment

Open your browser:
- **Application**: http://localhost:5000
- **Health Check**: http://localhost:5000/health
- **API Documentation**: http://localhost:5000

Check service status:
```bash
docker-compose ps
```

---

## 📊 Docker Commands Reference

### Service Management

```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down

# Restart services
docker-compose restart

# Stop and remove everything (including volumes)
docker-compose down -v
```

### Monitoring

```bash
# View logs (all services)
docker-compose logs -f

# View logs (specific service)
docker-compose logs -f backend
docker-compose logs -f mongodb

# Check service status
docker-compose ps

# Check resource usage
docker stats
```

### Troubleshooting

```bash
# Rebuild everything from scratch
docker-compose down -v
docker-compose build --no-cache
docker-compose up -d

# Access container shell
docker-compose exec backend /bin/bash

# View container details
docker inspect farmassist_app

# Clean up unused resources
docker system prune -a
```

---

## 🌐 Deploying to Cloud Platforms

### 1. AWS EC2

```bash
# SSH into your EC2 instance
ssh -i your-key.pem ubuntu@your-ec2-ip

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Clone your repo
git clone https://github.com/yourusername/FarmAssist.git
cd FarmAssist

# Deploy
docker-compose up -d --build

# Access via: http://your-ec2-ip:5000
```

**Important**: Configure Security Group to allow port 5000

### 2. DigitalOcean Droplet

```bash
# Create Docker Droplet from marketplace
# SSH into droplet

# Clone and deploy
git clone https://github.com/yourusername/FarmAssist.git
cd FarmAssist
docker-compose up -d --build

# Access via: http://your-droplet-ip:5000
```

### 3. Google Cloud Run

```bash
# Build and push to Google Container Registry
gcloud builds submit --tag gcr.io/PROJECT_ID/farmassist

# Deploy to Cloud Run
gcloud run deploy farmassist \
  --image gcr.io/PROJECT_ID/farmassist \
  --platform managed \
  --port 5000 \
  --allow-unauthenticated
```

### 4. Heroku with Docker

```bash
# Login to Heroku
heroku login
heroku container:login

# Create app
heroku create your-farmassist-app

# Deploy
heroku container:push web
heroku container:release web

# Open app
heroku open
```

### 5. Azure Container Instances

```bash
# Login to Azure
az login

# Create resource group
az group create --name farmassist-rg --location eastus

# Create container instance
az container create \
  --resource-group farmassist-rg \
  --name farmassist \
  --image your-dockerhub-username/farmassist:latest \
  --dns-name-label farmassist-app \
  --ports 5000
```

### 6. Render.com (Recommended for Beginners)

1. Push your code to GitHub
2. Go to https://render.com
3. Click "New +" → "Web Service"
4. Connect your GitHub repo
5. Select "Docker" as environment
6. Click "Create Web Service"

That's it! Render will auto-deploy.

---

## 🔐 Production Security Checklist

Before deploying to production:

- [ ] Change `SECRET_KEY` to a strong random value
- [ ] Set `FLASK_ENV=production`
- [ ] Use HTTPS (SSL/TLS certificates)
- [ ] Configure firewall rules
- [ ] Enable MongoDB authentication if using it
- [ ] Set up regular backups
- [ ] Configure rate limiting
- [ ] Set up monitoring and alerts
- [ ] Use environment variables for all secrets
- [ ] Enable Docker security scanning

---

## 📈 Performance Optimization

### Increase Workers

Edit `Dockerfile` CMD line:
```dockerfile
CMD ["gunicorn", "--bind", "0.0.0.0:5000", "--workers", "8", "--timeout", "120", "app:app"]
```

### Add Redis Caching (Optional)

Add to `docker-compose.yml`:
```yaml
redis:
  image: redis:alpine
  ports:
    - "6379:6379"
```

### Enable Nginx Reverse Proxy

Create `nginx.conf` and add nginx service to docker-compose.

---

## 🛠️ Maintenance

### Database Backups

```bash
# Backup MongoDB
docker-compose exec mongodb mongodump --out=/data/backup

# Restore
docker-compose exec mongodb mongorestore /data/backup
```

### Update Application

```bash
# Pull latest code
git pull origin main

# Rebuild and restart
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

### View Disk Usage

```bash
# Check Docker disk usage
docker system df

# Clean up old images
docker image prune -a
```

---

## ❓ Common Issues & Solutions

### Port Already in Use
```bash
# Find process using port 5000
netstat -ano | findstr :5000  # Windows
lsof -i :5000                 # Mac/Linux

# Kill the process or change port in docker-compose.yml
```

### Out of Memory
```bash
# Increase Docker memory in Docker Desktop Settings
# Settings → Resources → Memory (set to at least 4GB)
```

### Build Failures
```bash
# Clear Docker cache
docker builder prune -a

# Rebuild from scratch
docker-compose build --no-cache
```

### Cannot Connect to MongoDB
```bash
# Check if MongoDB is running
docker-compose ps

# Check MongoDB logs
docker-compose logs mongodb

# Restart MongoDB
docker-compose restart mongodb
```

---

## 📞 Support

- **Issues**: https://github.com/yourusername/FarmAssist/issues
- **Documentation**: Check README.md
- **Email**: support@farmassist.com

---

## 📝 License

MIT License - See LICENSE file for details
