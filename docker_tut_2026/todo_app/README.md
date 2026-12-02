# Todo App in Docker (smallest example)

A tiny React (Vite) todo app, built in a multi-stage Docker image and served by nginx.

## Files

| File | Purpose |
|---|---|
| `src/App.jsx` | The whole todo UI (state only, no backend) |
| `Dockerfile` | Stage 1: `node` runs `npm ci` and builds `dist/`. Stage 2: `nginx` serves it |
| `docker-compose.yml` | One service, host `8080` → container `80` |
| `.dockerignore` | Keeps `node_modules` and `dist` out of the build context |

## Run with Docker

```bash
docker build -t todo-demo .
docker run --rm -p 8080:80 todo-demo
```

Open http://localhost:8080

## Run with Compose

```bash
docker compose up --build
```

## Run locally without Docker (optional)

```bash
npm install
npm run dev
```

## Key Docker ideas shown here

- **Multi-stage build**: build tools stay in stage 1; the final image only has nginx + static files.
- **Layer caching**: `package.json` is copied before the source, so `npm install` is cached until deps change.
- **Port binding**: `-p 8080:80` maps host port 8080 to container port 80.
