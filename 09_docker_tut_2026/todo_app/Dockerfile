# Stage 1: build the React app with Node
FROM node:22-alpine AS build
WORKDIR /app
# Copy manifests first so the npm layer is cached until deps change
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: serve the static files with nginx (final image is small)
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
