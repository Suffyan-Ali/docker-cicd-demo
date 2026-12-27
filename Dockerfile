FROM node:24-alpine
WORKDIR /srv/app
COPY package*.json ./
RUN npm ci --omit=dev --ignore-scripts
COPY app.js ./
USER node
EXPOSE 3000
HEALTHCHECK --interval=15s --timeout=3s --retries=3 CMD ["node","-e","fetch('http://127.0.0.1:3000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
CMD ["node","app.js"]
