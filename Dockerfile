FROM node:24-slim AS build
WORKDIR /juice-shop
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:24-slim
WORKDIR /juice-shop
COPY --from=build --chown=node:node /juice-shop .
USER node
EXPOSE 3000
CMD ["node", "build/app.js"]
