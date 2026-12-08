# frontend/Dockerfile
FROM node:20-alpine

WORKDIR /app

# Install exactly the dependency versions recorded in the lock file.
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci

# Copy the rest of the frontend code
COPY . .

# `docker-compose.yml` serves the production bundle with `vite preview`.
# The development override replaces this command with the Vite dev server.
RUN npm run build

EXPOSE 3000
CMD ["npm", "run", "preview", "--", "--host", "0.0.0.0", "--port", "3000"]
