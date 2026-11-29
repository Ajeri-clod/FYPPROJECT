# Production image for Render (or any Docker host).
# Build with Bun (matches bun.lock), run the Nitro server with Node.
FROM oven/bun:1.4.4 AS build
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
# Show the three demo-login buttons on the hosted login page (build-time flag).
ARG VITE_DEMO_LOGIN=true
ENV VITE_DEMO_LOGIN=$VITE_DEMO_LOGIN
RUN bun run build

FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/.output ./.output
EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]
