# Sudo Photo Backend

Hono API for Sudo Photo with Supabase as the database and storage provider.

## Setup

```sh
pnpm install
cp .env.example .env
pnpm dev
```

Apply the SQL files in `supabase/` in order before using the API routes. If the original
schema was already applied, run `002_album_creation_flow.sql` to add the album ownership,
visibility, and public-share columns required by the album flow.

## Scripts

- `pnpm dev` starts the local API on `PORT`.
- `pnpm check` type-checks the backend.
- `pnpm build` compiles TypeScript into `dist`.
- `pnpm start` runs the compiled server.

## Routes

- `GET /health`
- `GET /api/photos`
- `POST /api/photos`
- `GET /api/photos/:id`
- `PATCH /api/photos/:id`
- `DELETE /api/photos/:id`
- `POST /api/uploads/sign`
