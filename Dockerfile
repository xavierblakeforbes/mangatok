# Build stage
FROM node:22-alpine AS builder

WORKDIR /app

RUN npm install -g pnpm@10.34.9

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

RUN pnpm install --frozen-lockfile

COPY . .

# Compile the Express backend
RUN pnpm run build:server

# Production stage
FROM node:22-alpine

WORKDIR /app

RUN npm install -g pnpm@10.34.9

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

RUN pnpm install --prod --frozen-lockfile

# Copy compiled backend
COPY --from=builder /app/server/dist ./server/dist
COPY --from=builder /app/server/package.json ./server/package.json

ENV PORT=8080

EXPOSE 8080

CMD ["pnpm", "start"]