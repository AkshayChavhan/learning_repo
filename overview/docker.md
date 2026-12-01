# Docker: Interview Revision
Everything worth recalling before a Docker interview, basic to advanced.
**One line:** Docker packages an app with its dependencies into an image that runs the same way on any compatible host.

## 🗺️ Map
```text
     BASICS               IMAGES                 DOCKERFILE
        \                    \                        \
 why ────\         layers ────\      CMD/ENTRYPOINT ───\
 vs VM ───\      tag/digest ───\      COPY/ADD, ARG/ENV ─\
 engine ───\      build cache ──\      multi-stage ───────\
            \                    \                         \
 ────────────────────────────────────────────────────────────►  DOCKER
            /                    /                         /
 lifecycle /     volumes ───────/      bridge + DNS ──────/
 run/exec /      bind mounts ──/       port publishing ──/
 signals /       tmpfs ───────/        compose ─────────/
        /                    /                         /
     CONTAINERS           STORAGE               NETWORK + COMPOSE

 Cross-cutting:  security · size · debugging · CI/registry · orchestration
```
| # | Topic | # | Topic |
|---|---|---|---|
| 1 | [What and why](#1--what-docker-is-and-why) | 11 | [Storage](#11--storage-volumes-bind-mounts-tmpfs) |
| 2 | [Container vs VM](#2--container-vs-vm) | 12 | [Port publishing](#12--port-publishing) |
| 3 | [Architecture](#3--architecture) | 13 | [Networking](#13--networking) |
| 4 | [Image vs container](#4--image-vs-container) | 14 | [Compose](#14--docker-compose) |
| 5 | [Commands](#5--essential-commands) | 15 | [Config and secrets](#15--env-config-and-secrets) |
| 6 | [Layers and cache](#6--layers-and-build-cache) | 16 | [Health and restarts](#16--healthchecks-and-restart-policies) |
| 7 | [Dockerfile instructions](#7--dockerfile-instructions) | 17 | [Resource limits](#17--resource-limits-and-cgroups) |
| 8 | [CMD vs ENTRYPOINT](#8--cmd-vs-entrypoint) | 18 | [Security](#18--security) |
| 9 | [Multi-stage and size](#9--multi-stage-builds-and-small-images) | 19 | [Debugging](#19--debugging) |
| 10 | [PID 1 and signals](#10--pid-1-and-signals) | 20 | [Registry, CI, orchestration](#20--registry-cicd-orchestration) |

Then: [questions](#-output--coding-questions) · [Q&A](#-interview-qa) · [traps](#️-traps) · [checklist](#-last-5-minutes-checklist)

## ⚡ 10-minute revision
1. **Image** = read-only template. **Container** = running instance = image + writable layer + process.
2. Containers **share the host kernel**; VMs each carry their own kernel.
3. **Namespaces** isolate what a process sees. **cgroups** limit what it uses. **OverlayFS** stacks the layers.
4. A container lives only as long as its **main process (PID 1)**.
5. `docker run` = `create` + `start`, always a **new** container. `start` revives an old one. `exec` runs inside a running one.
6. `stop` sends **SIGTERM**, waits 10 s by default, then **SIGKILL**. `kill` sends SIGKILL at once.
7. Only `RUN`, `COPY`, `ADD` (and `WORKDIR` when it creates a directory) change the filesystem. The rest is metadata.
8. A changed layer **invalidates every layer after it**. Copy the lockfile, install, then copy code.
9. Deleting a file in a later layer does **not** shrink the image or hide a secret.
10. `CMD` = default, replaced by args. `ENTRYPOINT` = fixed executable, args are appended.
11. Use **exec form** `["node","server.js"]` so the app gets signals directly.
12. `COPY` by default. `ADD` only for tar extraction or remote sources.
13. `ARG` = build time. `ENV` = build and run time. **Neither is for secrets.**
14. `EXPOSE` documents. `-p HOST:CONTAINER` publishes.
15. The app must listen on **0.0.0.0** inside, or the published port reaches nothing.
16. **localhost inside a container is that container.** Use the service name on a user-defined network.
17. Built-in **DNS by name** works on user-defined networks, not on the default bridge.
18. **Volume** = Docker-managed, for data. **Bind mount** = host path, for dev code. **tmpfs** = RAM.
19. Multi-stage: build in one stage, `COPY --from` only the output into a small final stage.
20. `depends_on` alone waits for **start**, not **ready**. Add `condition: service_healthy` plus a healthcheck.
21. `compose down` keeps named volumes. `down -v` **deletes** them.
22. Run as **non-root**, pin versions, drop capabilities, never mount `docker.sock` casually.
23. Exit codes: **137** = SIGKILL (often OOM), **143** = SIGTERM, **127** = command not found.
24. `latest` is just a **default tag name**, not "newest". Pin a tag or a **digest**.
25. First debugging moves: `ps -a` → `logs` → `inspect` → `exec`.

## 1. 🔥 What Docker is and why
Docker is a **containerization platform**: build, ship and run apps in isolated processes.

| Problem | How Docker solves it |
|---|---|
| "Works on my machine" | runtime, libraries and OS packages travel with the app |
| Dependency conflicts | each container has its own filesystem |
| Slow setup | `docker compose up` replaces a page of install steps |

It does **not** fix: bad config, CPU architecture mismatch, kernel differences, or lost data without volumes.

## 2. 🔥 Container vs VM
```text
   VIRTUAL MACHINES                    CONTAINERS
 ┌───────┐ ┌───────┐              ┌───────┐ ┌───────┐
 │ App A │ │ App B │              │ App A │ │ App B │
 │ Libs  │ │ Libs  │              │ Libs  │ │ Libs  │
 │GuestOS│ │GuestOS│              └───┬───┘ └───┬───┘
 │+kernel│ │+kernel│                  └────┬────┘   plain isolated processes
 └───┬───┘ └───┬───┘              ┌────────┴────────┐
 ┌───┴─────────┴───┐              │  SHARED HOST    │  (engine manages them,
 │   Hypervisor    │              │  LINUX KERNEL   │   it is not in the data path)
 ├─────────────────┤              ├─────────────────┤
 │    Hardware     │              │    Hardware     │
 └─────────────────┘              └─────────────────┘
```
| | VM | Container |
|---|---|---|
| Virtualizes | hardware | the OS view of a process |
| Kernel | own guest kernel | host's kernel |
| Size | usually GBs | usually MBs |
| Startup | tens of seconds to minutes | ms to seconds |
| Isolation | stronger (hypervisor boundary) | weaker (kernel is shared) |
| Choose for | untrusted code, other OS, custom kernel | microservices, CI, dev, scaling |

- **Docker Desktop on Mac/Windows runs a Linux VM**, because Linux containers need a Linux kernel.
- They work **together**: cloud containers usually run inside VMs.
- **Hybrids:** gVisor (user-space kernel), Kata and Firecracker (micro-VMs).

## 3. ⭐ Architecture
```text
 docker CLI ──REST API──► dockerd ──► containerd ──► shim ──► runc ──► your process
                            │          (lifecycle)  (parent)  (creates it, then exits)
                            └─► BuildKit (builds)            registry ◄── pull / push
```
| Piece | Job |
|---|---|
| **dockerd** | API, networks, volumes, coordination |
| **containerd** | pulls images, manages container lifecycle |
| **runc** | low-level OCI runtime; sets up namespaces and cgroups |
| **BuildKit** | default builder: parallel stages, cache and secret mounts |

| Kernel feature | Gives |
|---|---|
| **Namespaces** | separate pid, net, mnt, uts, ipc, user, cgroup views |
| **cgroups** | CPU, memory, PID and IO limits |
| **OverlayFS** | layered filesystem with copy-on-write |
| **Capabilities, seccomp, AppArmor/SELinux** | restrict what root and syscalls can do |

> Kubernetes dropped the *dockershim* in 1.24. It uses containerd or CRI-O. Docker-built images still work, since they are OCI images.

## 4. 🔥 Image vs container
```text
 Dockerfile ──build──► IMAGE ──run──► CONTAINER
 (recipe)              (read-only)    (running, writable top layer)
                          ├──────────► container 2
                          └──────────► container 3   all share the same read-only layers
```
| | Image | Container |
|---|---|---|
| State | immutable | mutable writable layer |
| Remove | `docker rmi` | `docker rm` |
| Identity | content hash `sha256:…` | random ID + name |

**Lifecycle**
```text
 create ─► CREATED ─start─► RUNNING ─stop / main process exits─► EXITED ─rm─► gone
                             │  ▲                                  │
                        pause▼  │unpause                           └─start─► RUNNING
                            PAUSED                     (writable layer kept until rm)
```
- **Copy-on-write:** the first write to a lower-layer file copies it up to the writable layer.
- **Tag vs digest:** `node:24` can move. `node@sha256:…` cannot.
- **Image name:** `registry/namespace/repo:tag`. Bare `nginx` means `docker.io/library/nginx:latest`.

## 5. 🔥 Essential commands
| Goal | Command |
|---|---|
| Build | `docker build -t app:1.0 .` |
| Run in background | `docker run -d --name web -p 8080:80 nginx:alpine` |
| Throwaway shell | `docker run --rm -it alpine sh` |
| Shell in a running container | `docker exec -it web sh` |
| List | `docker ps` / `docker ps -a` |
| Logs | `docker logs -f --tail 100 web` |
| Stop / start / remove | `docker stop web` / `start web` / `rm web` (`rm -f` = force) |
| Details | `docker inspect web`, `docker port web` |
| Live usage, processes | `docker stats`, `docker top web` |
| Image layers | `docker history app:1.0` |
| Publish | `docker tag app:1.0 me/app:1.0` → `docker push me/app:1.0` |
| Disk use | `docker system df` |

| Flag | Meaning |
|---|---|
| `-d` | detached |
| `-i` / `-t` | keep STDIN open / allocate a terminal |
| `--rm` | remove the container on exit, with its anonymous volumes |
| `-p` / `-P` | publish one port / all exposed ports to random host ports |
| `-v`, `--mount` | attach storage |
| `-e`, `--env-file` | environment |

| Pair | Difference |
|---|---|
| `run` vs `start` | new container vs existing one |
| `run` vs `exec` | new container vs new process in a running container |
| `exec` vs `attach` | new process vs connect to PID 1's streams |
| `stop` vs `kill` | SIGTERM, grace, SIGKILL vs SIGKILL at once |
| `rm` vs `rmi` | container vs image |
| `save` vs `export` | image with layers and history vs flattened container filesystem |

| Cleanup | Removes |
|---|---|
| `docker system prune` | stopped containers, unused networks, **dangling** images, unused build cache |
| `… -a` | also every image no container uses |
| `… --volumes` | also unused **anonymous** volumes |
| `docker volume prune -a` | all unused volumes, named too. **Data loss.** |

- **Dangling image** = untagged `<none>`, usually left when a rebuild moves the tag.
- **Detach** from `-it` without stopping: `Ctrl+P`, `Ctrl+Q`. `exit` in the main shell ends the container.
- `docker run ubuntu` exits at once: its default `bash` gets EOF with no STDIN. Same for plain `docker run -d node`.

## 6. 🔥 Layers and build cache
```text
 ┌───────────────────────────────┐
 │ writable layer  (per container)│  lost on rm
 ├───────────────────────────────┤
 │ COPY . .                       │  changes often   ▲ a change here
 │ RUN npm ci                     │                  │ rebuilds only upward
 │ COPY package*.json ./          │  changes rarely  │
 │ FROM node:24-alpine            │  shared on disk, stored once
 └───────────────────────────────┘
 ENV, CMD, EXPOSE, USER, LABEL… = metadata, no filesystem content
```
| Instruction | Cache key |
|---|---|
| `COPY` / `ADD` | checksum of file contents and metadata (mtime ignored) |
| `RUN` | command text + parent state. **Not** what the command would download today |
| `ARG` | a changed value busts the cache of later instructions that use it |
```dockerfile
# BAD: any code edit reinstalls dependencies
COPY . .
RUN npm ci

# GOOD: install is cached until the lockfile changes
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
```
| Practice | Why |
|---|---|
| `apt-get update && apt-get install -y --no-install-recommends x && rm -rf /var/lib/apt/lists/*` in **one** `RUN` | no stale package index; cleanup works only in the same layer |
| `.dockerignore` (`node_modules`, `.git`, `.env`, `dist`) | smaller context, fewer cache busts, no leaked files |
| `RUN --mount=type=cache,target=/root/.npm npm ci` | keeps the package cache between builds, outside the image |

## 7. 🔥 Dockerfile instructions
| Instruction | Does | Note |
|---|---|---|
| `FROM x AS y` | base image, starts a stage | `FROM scratch` = empty |
| `WORKDIR` | sets cwd, creates it | prefer over `RUN cd`, which does not persist |
| `COPY` | files from context or a stage | `--from`, `--chown`, `--chmod` |
| `ADD` | COPY + local tar extraction + URL/Git | use rarely |
| `RUN` | executes at **build** | creates a layer |
| `CMD` | default command at **run** | last one wins |
| `ENTRYPOINT` | main executable at run | last one wins |
| `EXPOSE` | documents a port | publishes nothing |
| `USER` | user for later `RUN` and runtime | default root |
| `VOLUME` | declares a mount point | creates anonymous volumes; often avoid |
| `HEALTHCHECK` | probe command | Kubernetes ignores it, uses its own probes |
| `STOPSIGNAL` | signal for `docker stop` | default SIGTERM |

| | `COPY` | `ADD` |
|---|---|---|
| Extracts local tar | ❌ | ✅ automatic |
| URL / Git source | ❌ | ✅ (a URL archive is **not** extracted by default) |

| | `ARG` | `ENV` |
|---|---|---|
| During build | ✅ after declaration, per stage | ✅ |
| In container | ❌ | ✅ |
| Set by | `--build-arg` | Dockerfile, or `-e` at run |
| Same name | overridden by `ENV` | wins |

- `ARG` **before `FROM`** is usable only in `FROM`. Redeclare it inside the stage to use it there.
- **Build context** = the files sent to the builder (the `.`). `COPY ../x` outside it fails.

## 8. 🔥 CMD vs ENTRYPOINT
| Dockerfile | `docker run img` | `docker run img foo` |
|---|---|---|
| `CMD ["echo","hi"]` | `echo hi` | `foo` |
| `ENTRYPOINT ["echo","hi"]` | `echo hi` | `echo hi foo` |
| `ENTRYPOINT ["echo"]` + `CMD ["hi"]` | `echo hi` | `echo foo` |
| `ENTRYPOINT echo hi` (shell form) | `sh -c "echo hi"` | `echo hi`, args **ignored** |

| | Exec form `["a","b"]` | Shell form `a b` |
|---|---|---|
| PID 1 | your app | usually `/bin/sh -c` |
| Signals | reach the app | may stop at the shell |
| `$VAR`, `&&`, pipes | ❌ not expanded | ✅ |
| JSON quotes | **double quotes** required | n/a |

- **Pattern:** `ENTRYPOINT` = the tool, `CMD` = default flags.
- Override the entrypoint: `docker run --entrypoint sh img`.
- Entrypoint scripts should end with **`exec "$@"`**, so the app replaces the shell as PID 1.

## 9. 🔥 Multi-stage builds and small images
```text
 STAGE build                      STAGE runtime (shipped)
 compilers, dev deps, source ──►  dist/ + prod deps only
                     COPY --from=build
```
```dockerfile
# syntax=docker/dockerfile:1
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:24-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build --chown=node:node /app/package.json ./
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist
USER node
EXPOSE 3000
CMD ["node", "dist/server.js"]
```
| Base | Trade-off |
|---|---|
| `node:24` (Debian) | large, everything included |
| `node:24-slim` | smaller, glibc, good default |
| `node:24-alpine` | very small, **musl** libc, some native modules break |
| distroless | no shell or package manager; harder to debug, less to attack |
| `scratch` | empty; for static binaries such as Go |

- **Build only one stage:** `docker build --target build .` (useful for tests).
- **Multi-arch:** `docker buildx build --platform linux/amd64,linux/arm64 --push -t me/app .`

## 10. ⭐ PID 1 and signals
| PID 1 duty | Problem if ignored |
|---|---|
| Handle SIGTERM | the kernel ignores signals with default action for PID 1 → 10 s hang, then SIGKILL |
| Reap zombies | dead children pile up |
```js
process.on("SIGTERM", () => {
  server.close(() => process.exit(0)); // finish in-flight requests
});
```
- Fixes: exec form, handle SIGTERM, or `docker run --init` (adds **tini**).
- Prefer `CMD ["node","server.js"]` over `npm start`, to avoid an extra process between Docker and the app.

| Exit code | Meaning | Exit code | Meaning |
|---|---|---|---|
| 0 / 1 | clean / app error | 130 | SIGINT (128+2) |
| 125 | `docker run` itself failed | 137 | SIGKILL (128+9): OOM, `kill`, stop timeout |
| 126 | found, not executable | 139 | SIGSEGV (128+11) |
| 127 | command not found | 143 | SIGTERM (128+15) |

## 11. 🔥 Storage: volumes, bind mounts, tmpfs
```text
 HOST                                    CONTAINER
 Docker area (volumes/pgdata) ── volume ─► /var/lib/postgresql/data
 ./src                        ── bind ───► /app/src
 RAM                          ── tmpfs ──► /tmp
 (nothing)                       writable layer: gone on rm
```
| | Named volume | Bind mount | tmpfs |
|---|---|---|---|
| Managed by | Docker | you (host path) | kernel RAM |
| Syntax | `-v data:/path` | `-v "$PWD/src:/app/src"` | `--tmpfs /tmp` |
| Survives `docker rm` | ✅ | ✅ | ❌ (gone on stop) |
| Best for | databases | dev live reload, config | secrets, scratch data |
| Empty mount over existing image files | Docker **copies image files into a new empty volume** | host content **hides** image files | hides them |

- `--mount type=bind,source=…,target=…` is explicit and **errors** if the source is missing. `-v` silently creates a directory.
- **Anonymous volume** = no name (`-v /app/node_modules`). Dev trick: protects container `node_modules` from the bind mount.
- **Permissions:** on Linux, UIDs must match between host and container.
- **Postgres gotcha:** up to 17 mount `/var/lib/postgresql/data`; the official 18+ image uses `/var/lib/postgresql`.

## 12. 🔥 Port publishing
```text
 browser ─► localhost:8080 ─► [host 8080] ──-p 8080:3000──► [container 3000] ─► app on 0.0.0.0:3000
```
| Flag | Effect |
|---|---|
| `-p 8080:3000` | host 8080 → container 3000, **all host interfaces** |
| `-p 127.0.0.1:8080:3000` | host loopback only (safer for DBs) |
| `-P` | every `EXPOSE`d port → random host ports |

| Cannot reach the app? | Cause |
|---|---|
| Connection reset or empty reply | app listens on `127.0.0.1` inside; use `0.0.0.0` |
| Connection refused | not published, wrong container port, or app not running |
| Exposed despite `ufw` | Docker writes its own firewall rules; published ports can bypass ufw |

Two containers can share a **container** port, not the same **host** IP and port.

## 13. 🔥 Networking
| Driver | What | Use |
|---|---|---|
| **bridge** (default) | private network, NAT out, IP only, no name DNS | quick tests |
| **user-defined bridge** | same + **DNS by name** + isolation | almost always |
| **host** | shares the host network, `-p` ignored | performance on Linux; opt-in feature on Docker Desktop |
| **none** | loopback only | sealed jobs |
| **overlay** | spans hosts | Swarm |
| **macvlan / ipvlan** | container gets a LAN address | legacy or network appliances |
```bash
docker network create app-net
docker run -d --name mongo --network app-net mongo:8
docker run -d --name api --network app-net -p 127.0.0.1:5000:5000 my-api
# inside api: mongodb://mongo:27017   (container name + CONTAINER port)
```
| Caller → target | Address |
|---|---|
| Host app → container | `localhost:<published port>` |
| Container → container, same network | `<name>:<container port>`, no `-p` needed |
| Container → app on host | `host.docker.internal` (Linux: add `--add-host=host.docker.internal:host-gateway`) |
| Browser → container | published host port. Browser **cannot** resolve service names |

- `--internal` network: no outside access. Good for databases.

## 14. 🔥 Docker Compose
One YAML file describes services, networks and volumes for **one host**.
```yaml
services:
  api:
    build: .
    ports: ["127.0.0.1:3000:3000"]
    environment:
      DATABASE_URL: postgres://app:${DB_PASSWORD:?set DB_PASSWORD}@db:5432/app
    depends_on:
      db: { condition: service_healthy }
    restart: unless-stopped
    networks: [front, back]

  db:
    image: postgres:17-alpine
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: ${DB_PASSWORD:?set DB_PASSWORD}
      POSTGRES_DB: app
    volumes: ["pgdata:/var/lib/postgresql/data"]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app -d app"]
      interval: 5s
      timeout: 3s
      retries: 10
    networks: [back]        # no ports: only api can reach it

volumes:
  pgdata:

networks:
  front:
  back:
    internal: true
```
| Command | Does |
|---|---|
| `docker compose up -d --build` | build and start |
| `docker compose down` | remove containers + networks, **keep named volumes** |
| `docker compose down -v` | also delete volumes |
| `docker compose logs -f api` / `exec api sh` | debug |
| `docker compose run --rm api npm test` | one-off container |
| `docker compose config` | resolved file; first check for YAML or env bugs |

| `depends_on` condition | Waits for |
|---|---|
| `service_started` (default) | container started |
| `service_healthy` | healthcheck passes |
| `service_completed_successfully` | one-off job exits 0 (migrations) |

- Compose creates a **default network**; service name = hostname.
- Top-level `version:` is **obsolete** and ignored with a warning.
- `.env` beside the file feeds `${VAR}` **interpolation**. `env_file:` feeds the **container**. Different things.
- `compose.override.yaml` is merged automatically; `profiles:` make services optional.

## 15. ⭐ Env, config and secrets
| Method | Secret safe? |
|---|---|
| `ENV` in Dockerfile | ❌ visible in `docker inspect` / `history` |
| `ARG` | ❌ can appear in history and provenance |
| `COPY .env` then `RUN rm .env` | ❌ still in the earlier layer |
| `-e` / `--env-file` | ⚠️ visible to anyone who can inspect the container |
| `RUN --mount=type=secret` | ✅ build secrets, not stored in a layer |
| Compose / Swarm `secrets` (`/run/secrets/x`) | ✅ better; file based |
| Vault, cloud secret manager | ✅ production |
```dockerfile
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc npm ci
# docker build --secret id=npmrc,src=$HOME/.npmrc .
```
**Rule:** same image everywhere; inject config at run time. If a secret ever got pushed, **rotate** it.

## 16. ⭐ Healthchecks and restart policies
```dockerfile
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/health || exit 1
```
States: `starting` → `healthy` / `unhealthy`. Plain Docker **does not restart** an unhealthy container; Swarm replaces it.

| Policy | Restarts on crash | After daemon restart | After manual `stop` |
|---|---|---|---|
| `no` (default) | ❌ | ❌ | ❌ |
| `on-failure[:N]` | ✅ non-zero exit only | ❌ | ❌ |
| `always` | ✅ | ✅ **even if manually stopped** | ❌ until daemon restart |
| `unless-stopped` | ✅ | ✅ unless manually stopped | ❌ |

## 17. 💡 Resource limits and cgroups
| Flag | Limits |
|---|---|
| `--memory 512m` | hard memory cap; exceed → kernel OOM kill (137) |
| `--cpus 1.5` | CPU quota; exceed → **throttled**, not killed |
| `--pids-limit 200` | stops fork bombs |

- Default: **no limits**. One container can starve the host.
- Check OOM: `docker inspect -f '{{.State.OOMKilled}}' web`.

## 18. 🔥 Security
```text
 BUILD                     RUN                            SUPPLY CHAIN
 minimal pinned base       non-root USER                  scan (docker scout, trivy)
 no secrets in layers      --cap-drop ALL                 sign images, SBOM
 .dockerignore             --read-only + --tmpfs /tmp     private registry
 multi-stage               --security-opt no-new-privileges
                           limits, internal networks
```
| Risk | Why | Fix |
|---|---|---|
| Root in container | same UID 0 as host unless userns-remap; worse after an escape | `USER`, rootless mode |
| `-v /var/run/docker.sock` | control of the daemon = **root on host** | avoid; socket proxy or rootless builders |
| `--privileged` | almost all isolation off, host devices visible | add single `--cap-add` |
| DB published on `0.0.0.0` | open to the network | no `ports`, or `127.0.0.1:` |

Non-root cannot **write** root-owned files: use `COPY --chown`. Prefer app ports above 1024.

## 19. 🔥 Debugging
```text
 Is it running?  docker ps -a ──► exited? ──► docker logs + exit code ──► inspect State
        │ yes
 Reachable? ──► docker port ─► app on 0.0.0.0? ─► same network? ─► exec: nslookup / wget
        │ yes
 Slow? ──► docker stats ─► limits / OOM / disk (docker system df)
```
| Symptom | Likely cause |
|---|---|
| Exits at once, code 0 | main process finished or no foreground process |
| 127 / `not found` | wrong path, missing binary, or CRLF in script shebang |
| `exec format error` | wrong CPU architecture, or script lacks a shebang |
| `ECONNREFUSED 127.0.0.1:5432` | used localhost instead of service name |
| `permission denied` on volume | UID mismatch |
| `no space left on device` | `docker system df`, then prune |
| Code change not visible | not rebuilt, or volume hides the new files |
| DB password change ignored | init env vars apply only on an **empty** data directory |
```bash
docker run --rm -it --entrypoint sh app:1.0     # crashes on start? look inside
docker inspect -f '{{.State.ExitCode}} {{.State.OOMKilled}}' web
docker run --rm -it --network container:web nicolaka/netshoot   # tools for distroless
docker build --progress=plain --no-cache .      # full build output
```
Apps should log to **stdout/stderr**. The default `json-file` driver has no rotation: set `max-size` and `max-file`.

## 20. ⭐ Registry, CI/CD, orchestration
```text
 push code ─► CI: build (cache) ─► test ─► scan ─► push app:<git-sha> ─► deploy same digest
```
- **Tag with the git SHA** or a version. Promote the **same image**, do not rebuild per environment.
- Registries: Docker Hub, GHCR, ECR, Artifact Registry. Flow: `docker login` → `tag` → `push`.

| | Compose | Swarm | Kubernetes |
|---|---|---|---|
| Hosts | one | many | many |
| Self-healing | restart policy | ✅ | ✅ |
| Autoscaling | ❌ | ❌ | ✅ HPA |
| Rolling updates | ❌ | ✅ | ✅ |

**Orchestration** = schedule, scale, heal, load balance, roll out and roll back containers over many machines.

## 🧩 Output / coding questions
| # | Question | Answer and why |
|---|---|---|
| 1 | `CMD ["node","app.js"]`, then `docker run img ls` | `ls`: run args replace CMD |
| 2 | `ENTRYPOINT ["node"]` + `CMD ["app.js"]`, then `run img test.js` | `node test.js`: args replace CMD, then append to ENTRYPOINT |
| 3 | `FROM alpine`, `RUN mkdir /app && cd /app`, `CMD ["pwd"]` | `/`: each `RUN` is a new shell. Use `WORKDIR` |
| 4 | `RUN curl -o /big.zip …` then `RUN rm /big.zip`. Smaller? | No: the file stays in the first layer. Do both in one `RUN` |
| 5 | `CMD ["echo","$HOME"]` | `$HOME`: no shell in exec form. Use `["sh","-c","echo $HOME"]` |
| 6 | `ARG V=1`, `ENV V=2`, `CMD ["sh","-c","echo $V"]` | `2`: ARG is gone at run time, and ENV overrides it at build |
| 7 | `ARG TAG=3.20`, `FROM alpine:${TAG}`, `RUN echo "[$TAG]"` | `[]`: ARG before FROM is outside the stage. Redeclare `ARG TAG` |
| 8 | File written with no mount. After `stop`+`start`? After `rm`+`run`? | Kept, then lost: the writable layer dies with `rm` |
| 9 | `-p 127.0.0.1:5432:5432` vs `-p 5432:5432` from another machine | Only the second is reachable: no IP = all interfaces |
| 10 | `DB_HOST=localhost`, db has `ports: "5433:5432"`. Fix for the API container? | `db:5432`: service name + container port |
| 11 | Bind mount `.:/app` gives "Cannot find module express" | It hides the image's `node_modules`. Add volume `/app/node_modules` |
| 12 | ENTRYPOINT script ends with `node server.js`; stop takes 10 s | The shell is PID 1. End with `exec node server.js` or `exec "$@"` |

**13. Review this Dockerfile.**
```dockerfile
FROM node:latest
COPY . .
RUN npm install
CMD npm start
```
Pin the base. Add `WORKDIR` and `.dockerignore`. Copy the lockfile first, use `npm ci`, run as `node`, use exec-form CMD.

## 🎯 Interview Q&A
### Basic
1. **What is Docker?** A platform that packages an app and its dependencies into an image and runs it as an isolated process, the same way everywhere.
2. **Image vs container?** An image is a read-only template. A container is a running instance with its own writable layer.
3. **Container vs VM?** A VM virtualizes hardware and has its own kernel. A container is an isolated process on the host kernel, so it is lighter but less isolated.
4. **`run` vs `start` vs `exec`?** `run` makes a new container, `start` revives a stopped one, `exec` runs a command in a running one.
5. **Why does `docker run ubuntu` exit at once?** Its main process ends because bash has no input. The container ends with PID 1.
6. **What does `-p 8080:80` mean?** Traffic to host port 8080 goes to container port 80. Host is on the left.
7. **EXPOSE vs `-p`?** EXPOSE is documentation, also used by `-P`. Only `-p` or `-P` opens a host port.
8. **Is data kept when a container is removed?** Not the writable layer. I use a volume for anything that must persist.
9. **What is `latest`?** Just the default tag. It can point to anything, so I pin versions.

### Intermediate
10. **What are layers, and why care?** Filesystem changes stacked read-only and shared between images. They give caching, small pulls and saved disk.
11. **How does the build cache work?** Each step is reused if its inputs and all earlier steps are unchanged. One miss rebuilds everything after it.
12. **CMD vs ENTRYPOINT?** CMD is a default that run arguments replace. ENTRYPOINT is the fixed executable and the arguments go to it.
13. **COPY vs ADD?** COPY only copies. ADD also unpacks local tars and fetches URLs, so I use COPY unless I need that.
14. **ARG vs ENV?** ARG exists only during the build. ENV also exists in the container. Neither should hold secrets.
15. **Shell vs exec form?** Exec form runs the binary directly so it gets signals. Shell form allows variables but puts a shell in front.
16. **What is a multi-stage build?** Several FROM stages. I build in one and copy only the artifacts into a clean final image.
17. **Volume vs bind mount?** Docker manages volumes, which suit databases. Bind mounts map a host path, which suits dev code.
18. **How do two containers talk?** Put them on one user-defined network and use the name and container port. No publishing needed.
19. **What does `.dockerignore` do?** Keeps files out of the build context, so builds are faster and secrets or `node_modules` don't leak in.
20. **What does `depends_on` guarantee?** By default only start order. For readiness I use `service_healthy`, and the app should still retry.
21. **`docker compose down` vs `stop`?** `stop` keeps containers. `down` removes containers and networks but keeps named volumes unless I add `-v`.
22. **How do you shrink an image?** Small base, multi-stage, production deps only, `.dockerignore`, and cleanup in the same RUN.
23. **Alpine: any downside?** It uses musl instead of glibc, so some native modules or prebuilt binaries fail. Slim is a safer default.
24. **How do you pass secrets at build time?** BuildKit secret mounts. ARG and ENV leave traces in the image metadata.
25. **How do you debug a container that keeps crashing?** `ps -a` for the exit code, `logs`, `inspect` for OOM, then run the image with a shell entrypoint.

### Advanced
26. **How does Docker isolate processes?** Namespaces limit what a process sees, cgroups limit what it uses, and capabilities plus seccomp limit what it may do.
27. **What happens on `docker run nginx`?** The CLI calls dockerd, which pulls missing layers, adds a writable layer and network, then containerd and runc start the process.
28. **What is copy-on-write?** Files are read from shared lower layers. The first write copies the file up to the container's layer.
29. **Why is PID 1 special?** It gets no default signal handling and must reap zombies. I use exec form, handle SIGTERM, or add `--init`.
30. **How do you do graceful shutdown?** Handle SIGTERM, stop accepting requests, finish the active ones and exit before the grace period ends.
31. **What does 137 mean?** The process got SIGKILL. I check `OOMKilled`; otherwise it was a kill or a stop timeout.
32. **Why is mounting docker.sock dangerous?** It gives full control of the daemon, so a process can start a privileged container and own the host.
33. **Is root in a container root on the host?** Same UID unless user namespaces remap it, though with fewer capabilities. After an escape it matters, so run non-root.
34. **How do you harden a container?** Non-root, drop all capabilities, read-only filesystem, no-new-privileges, limits, minimal pinned base and image scans.
35. **Tag vs digest?** A tag is a movable pointer, a digest is a content hash. Digests give reproducible deploys.
36. **Is Docker needed for Kubernetes?** No. Kubernetes talks to containerd or CRI-O, and Docker images run there because they follow OCI.
37. **When would you not use containers?** Strong isolation for untrusted code, a different OS or kernel, or a simple app where the overhead adds no value.
38. **How do you run DB migrations in Compose?** A one-off migrate service, with the API depending on `service_completed_successfully`.

## ⚠️ Traps
| Wrong belief | Truth |
|---|---|
| A container is a lightweight VM | It is an isolated process sharing the host kernel |
| Every instruction adds a filesystem layer | Only those that change files; the rest is metadata |
| `EXPOSE` opens the port | Documentation only |
| `-p CONTAINER:HOST` | It is `HOST:CONTAINER` |
| `localhost` reaches the other container | It is this container. Use the service name |
| A stopped container loses its data | Only `rm` discards the writable layer |
| `RUN rm secret` removes it | It stays in the earlier layer |
| `latest` = newest | Just the default tag |
| `depends_on` waits until the DB is ready | Only start, unless `service_healthy` |
| Unhealthy containers restart themselves | Not in plain Docker |
| `docker run -d node:24` gives a web server | Node's REPL gets EOF and exits |
| `system prune` deletes volumes | Not without `--volumes`, and then only anonymous ones |
| `docker compose restart` applies config edits | Use `up -d` to recreate |

## ✅ Last-5-minutes checklist

Can you explain, out loud:
- [ ] Docker in one sentence, and container vs VM with the shared-kernel point?
- [ ] Namespaces, cgroups, OverlayFS, copy-on-write in one line each?
- [ ] Why the lockfile is copied before the code?
- [ ] CMD vs ENTRYPOINT with the args table, and exec vs shell form?
- [ ] COPY vs ADD, ARG vs ENV, RUN vs CMD?
- [ ] A multi-stage Dockerfile from memory?
- [ ] PID 1, SIGTERM, and exit codes 127, 137, 143?
- [ ] Volume vs bind mount vs tmpfs?
- [ ] `HOST:CONTAINER`, EXPOSE, the 0.0.0.0 rule, and service-name DNS vs localhost?
- [ ] A Compose file with healthcheck and `depends_on`?
- [ ] Five hardening steps, and the debug order?
- [ ] Compose vs Swarm vs Kubernetes?
