# ====================================
# Stage 1: Build
# ====================================
FROM node:22-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --legacy-peer-deps

# Copy source code
COPY . .

# Build the application
RUN npm run build

# ====================================
# Stage 2: Production
# ====================================
FROM node:22-alpine AS runner

WORKDIR /app

# Create non-root user for security
RUN addgroup --system --gid 1001 nodejs \
    && adduser --system --uid 1001 angular

# Copy built application from builder
COPY --from=builder /app/dist/app_angular_ssr ./dist/app_angular_ssr
COPY --from=builder /app/package*.json ./

# Install only production dependencies
RUN npm ci --legacy-peer-deps --omit=dev

# Change ownership to non-root user
RUN chown -R angular:nodejs /app

# Switch to non-root user
USER angular

# Expose port
EXPOSE 4000

# Set environment variables
ENV NODE_ENV=production
ENV PORT=4000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:4000/health || exit 1

# Start the server
CMD ["node", "dist/app_angular_ssr/server/server.mjs"]
