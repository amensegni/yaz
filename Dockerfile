FROM oven/bun:1 AS build
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
RUN bunx vp check && bunx vp test run && bunx vp build

FROM oven/bun:1 AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/package.json /app/bun.lock ./
RUN bun install --frozen-lockfile --production
COPY --from=build /app/src/server.ts ./src/server.ts
COPY --from=build /app/dist ./dist
EXPOSE 3000
CMD ["bun", "src/server.ts"]
