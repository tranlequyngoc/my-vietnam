FROM node:20-alpine
WORKDIR /app
COPY . .
ENV HOST=0.0.0.0
ENV PORT=8788
ENV MYVIETNAM_DATA_DIR=/data
VOLUME ["/data"]
EXPOSE 8788
CMD ["node", "server.js"]
