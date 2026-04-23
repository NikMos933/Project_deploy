FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY server.js ./
COPY config/ ./config/
COPY routes/ ./routes/
COPY middleware/ ./middleware/
COPY models/ ./models/
COPY migrate.js ./

EXPOSE 5000

CMD ["node", "server.js"]