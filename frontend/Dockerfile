FROM node:20-alpine AS build
WORKDIR /app

COPY package.json .
RUN npm install

COPY . .
RUN npm run build

FROM nginx:1.27-alpine
RUN mkdir -p /tmp/nginx /var/cache/nginx /usr/share/nginx/html \
    && chown -R nginx:nginx /tmp/nginx /var/cache/nginx /usr/share/nginx/html /etc/nginx/conf.d

WORKDIR /usr/share/nginx/html

COPY nginx/nginx.conf /etc/nginx/nginx.conf
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist .

RUN chown -R nginx:nginx /usr/share/nginx/html

USER nginx

EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]
