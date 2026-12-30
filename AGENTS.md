# Yaz

Local-only tool shell for preparing video or direct file links for download.

## Stack

Bun, Vite Plus 1.12.0, React 19, TypeScript, Tailwind CSS v4, Effect v4 with `@effect/platform-bun`, and Fabric Kit controls via the shadcn registry.

## Commands

- `bun install --frozen-lockfile`
- `bunx vp check` (format, lint, types)
- `bunx vp test run`
- `bunx vp build`
- `bun src/server.ts` (serves `/health` and `dist` on `0.0.0.0:3000`)
- `docker compose up --build`

## Rules

- Keep exact pinned versions in `package.json` and `bun.lock`.
- The UI is a single tool screen at `/`. No landing page, gradients, nested cards, or marketing copy.
- Download button stays disabled until a real backend exists. No fake success states.
- Keep server routes in `src/server.ts` using Effect HTTP APIs (`effect/http`, `@effect/platform-bun`).
- No deployment configs, CI pipelines, databases, queues, or downloader binaries in this repository.
