# Stage 1: Build static bundle
FROM node:20-alpine AS build

WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY . .
ARG VITE_API_URL=
ARG VITE_CURRENCY=USD
ENV VITE_API_URL=$VITE_API_URL \
    VITE_CURRENCY=$VITE_CURRENCY
RUN npm run build

# Stage 2: Serve SPA with Nginx
FROM nginx:alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
