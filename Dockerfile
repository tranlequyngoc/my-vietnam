FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=8788
ENV MYVIETNAM_DATA_DIR=/data
VOLUME ["/data"]
COPY . .
EXPOSE 8788
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8788/api/health || exit 1
STOPSIGNAL SIGTERM
CMD ["node", "server.js"]
