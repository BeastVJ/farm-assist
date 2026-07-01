#!/bin/bash

# FarmAssist Quick Deployment Script
# Works on Linux, Mac, and Windows (Git Bash/WSL)

set -e  # Exit on error

echo "=========================================="
echo "  FarmAssist Quick Deployment"
echo "=========================================="
echo ""

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check prerequisites
echo "Checking prerequisites..."

if ! command_exists docker; then
    echo -e "${RED}Error: Docker is not installed${NC}"
    echo "Please install Docker from: https://www.docker.com/products/docker-desktop"
    exit 1
fi

if ! command_exists docker-compose; then
    echo -e "${RED}Error: Docker Compose is not installed${NC}"
    echo "Please install Docker Compose"
    exit 1
fi

echo -e "${GREEN}✓ Docker is installed${NC}"
echo -e "${GREEN}✓ Docker Compose is installed${NC}"
echo ""

# Check if .env exists
if [ ! -f ".env" ]; then
    echo -e "${YELLOW}Warning: .env file not found. Creating from .env.example...${NC}"
    if [ -f ".env.example" ]; then
        cp .env.example .env
        echo -e "${GREEN}✓ Created .env file${NC}"
        echo -e "${YELLOW}Please edit .env file with your configuration${NC}"
    fi
fi

# Menu
echo "Select deployment option:"
echo "1. Local Development (Quick Start)"
echo "2. Production Build (Optimized)"
echo "3. Stop All Services"
echo "4. View Logs"
echo "5. Clean Everything"
echo ""

read -p "Enter your choice (1-5): " choice

case $choice in
    1)
        echo ""
        echo "Starting local development environment..."
        docker-compose up -d --build
        echo ""
        echo -e "${GREEN}✓ Services started successfully!${NC}"
        echo ""
        echo "Access your application:"
        echo "  Frontend + Backend: http://localhost:5000"
        echo "  Health Check: http://localhost:5000/health"
        echo "  MongoDB: localhost:27017"
        echo ""
        echo "View logs: docker-compose logs -f"
        echo "Stop services: docker-compose down"
        ;;
    2)
        echo ""
        echo "Building production image..."
        docker-compose build --no-cache
        docker-compose up -d
        echo ""
        echo -e "${GREEN}✓ Production build complete!${NC}"
        echo ""
        echo "Application is running at: http://localhost:5000"
        ;;
    3)
        echo ""
        echo "Stopping all services..."
        docker-compose down
        echo -e "${GREEN}✓ All services stopped${NC}"
        ;;
    4)
        echo ""
        echo "Showing logs (Ctrl+C to exit)..."
        docker-compose logs -f
        ;;
    5)
        echo ""
        read -p "This will remove all containers, images, and volumes. Continue? (yes/no): " confirm
        if [ "$confirm" = "yes" ]; then
            docker-compose down -v
            docker system prune -af --volumes
            echo -e "${GREEN}✓ Everything cleaned up${NC}"
        else
            echo "Cancelled."
        fi
        ;;
    *)
        echo -e "${RED}Invalid choice${NC}"
        exit 1
        ;;
esac

echo ""
echo "Done!"
