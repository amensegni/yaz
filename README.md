# Yaz

Local tool shell for video and direct file download links. Download is not implemented yet.

Stack: Bun, Vite Plus 1.12.0, React, TypeScript, Tailwind v4, Effect v4, Fabric Kit.

```bash
bun install --frozen-lockfile
bunx vp dev
bunx vp build && bun src/server.ts
docker compose up --build
```

`/` serves the app; `/health` returns `{"status":"ok"}` on port 3000.
