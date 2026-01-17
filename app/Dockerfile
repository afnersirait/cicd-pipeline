# Multi-stage Docker build for production-ready Node.js application

# Stage 1: Build stage
FROM node:18-alpine AS builder

LABEL maintainer="DevOps Team <devops@example.com>"
LABEL description="Sample application for CI/CD pipeline"

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production && \
    npm cache clean --force

# Copy application source
COPY . .

# Build application
RUN npm run build

# Stage 2: Production stage
FROM node:18-alpine AS production

# Build arguments
ARG BUILD_DATE
ARG VCS_REF
ARG VERSION

# Labels
LABEL org.opencontainers.image.created="${BUILD_DATE}"
LABEL org.opencontainers.image.authors="DevOps Team <devops@example.com>"
LABEL org.opencontainers.image.url="https://github.com/yourusername/cicd-pipeline"
LABEL org.opencontainers.image.documentation="https://github.com/yourusername/cicd-pipeline/blob/main/README.md"
LABEL org.opencontainers.image.source="https://github.com/yourusername/cicd-pipeline"
LABEL org.opencontainers.image.version="${VERSION}"
LABEL org.opencontainers.image.revision="${VCS_REF}"
LABEL org.opencontainers.image.vendor="Your Organization"
LABEL org.opencontainers.image.title="Sample App"
LABEL org.opencontainers.image.description="Enterprise CI/CD Pipeline Sample Application"

# Install security updates and dumb-init
RUN apk --no-cache upgrade && \
    apk --no-cache add dumb-init curl && \
    rm -rf /var/cache/apk/*

# Create non-root user
RUN addgroup -g 1000 appuser && \
    adduser -D -u 1000 -G appuser appuser

WORKDIR /app

# Copy built application from builder stage
COPY --from=builder --chown=appuser:appuser /app/dist ./dist
COPY --from=builder --chown=appuser:appuser /app/node_modules ./node_modules
COPY --from=builder --chown=appuser:appuser /app/package*.json ./

# Create necessary directories with correct permissions
RUN mkdir -p /app/cache /app/logs && \
    chown -R appuser:appuser /app

# Switch to non-root user
USER appuser

# Expose ports
EXPOSE 8080 9090

# Health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
    CMD curl -f http://localhost:8080/health/live || exit 1

# Set environment variables
ENV NODE_ENV=production \
    PORT=8080 \
    METRICS_PORT=9090

# Use dumb-init to handle signals properly
ENTRYPOINT ["/usr/bin/dumb-init", "--"]

# Start application
CMD ["node", "dist/index.js"]
