FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund
COPY rooms.mjs server.mjs ./
ENV NODE_ENV=production
ENV PORT=8080
ENV RIFT_HOST=0.0.0.0
EXPOSE 8080
CMD ["node", "server.mjs"]
