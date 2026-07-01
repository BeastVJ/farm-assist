# ============================================
# Stage 1: Build React frontend
# ============================================
FROM node:18-alpine AS frontend-build
WORKDIR /app/frontend

# Copy package files and install dependencies
COPY frontend/package*.json ./
RUN npm ci

# Copy frontend source and build
COPY frontend/ ./
RUN npm run build

# ============================================
# Stage 2: Python backend (serves API + static files)
# ============================================
FROM python:3.9-slim AS backend

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    g++ \
    && rm -rf /var/lib/apt/lists/* \
    && apt-get clean

# Copy and install Python dependencies
COPY backend/requirements.txt ./
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

# Copy backend code
COPY backend/ ./

# Copy built frontend (to a temp dir first to rearrange file structure)
COPY --from=frontend-build /app/frontend/build /tmp/react-build
RUN mkdir -p /app/static && \
    cp /tmp/react-build/index.html /app/static/ && \
    cp -r /tmp/react-build/static/* /app/static/ 2>/dev/null; true && \
    for f in /tmp/react-build/*; do \
        base="$(basename "$f")"; \
        [ "$base" != "index.html" ] && [ "$base" != "static" ] && \
        cp -r "$f" /app/static/; \
    done 2>/dev/null; true && \
    rm -rf /tmp/react-build

# Create necessary directories
RUN mkdir -p uploads ml_models data && \
    chmod 755 uploads ml_models data

# Create non-root user for security
RUN useradd -m -u 1000 farmassist && \
    chown -R farmassist:farmassist /app

# Switch to non-root user
USER farmassist

# Expose port
EXPOSE 5000

# Set environment variables
ENV FLASK_APP=app.py \
    FLASK_ENV=production \
    PYTHONUNBUFFERED=1 \
    PORT=5000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD python -c "import requests; requests.get('http://localhost:5000/health')"

# Run the application with gunicorn
CMD ["gunicorn", "--bind", "0.0.0.0:5000", "--workers", "4", "--timeout", "120", "app:app"]