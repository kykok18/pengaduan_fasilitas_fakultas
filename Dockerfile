FROM node:24-trixie-slim AS node-runtime

FROM php:8.3-cli AS application

COPY --from=node-runtime /usr/local/bin/node /usr/local/bin/node
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

RUN apt-get update && apt-get install -y --no-install-recommends \
      ca-certificates \
      nginx \
      supervisor \
      gettext-base \
      libjpeg-dev \
      libpng-dev \
      libwebp-dev \
      libfreetype6-dev \
      libheif-dev \
      libmagickwand-dev \
      imagemagick \
      libzip-dev \
      unzip \
    && docker-php-ext-configure gd \
      --with-freetype \
      --with-jpeg \
      --with-webp \
    && docker-php-ext-install -j"$(nproc)" mysqli gd zip \
    && pecl install imagick \
    && docker-php-ext-enable imagick \
    && php -r 'exit(extension_loaded("imagick") ? 0 : 1);' \
    && identify -list format | grep -qi HEIC \
    && rm -rf /var/lib/apt/lists/* \
    && rm -f /etc/nginx/sites-enabled/default

RUN printf '%s\n' \
    'upload_max_filesize=10M' \
    'post_max_size=12M' \
    'max_execution_time=60' \
    > /usr/local/etc/php/conf.d/uploads.ini

WORKDIR /var/www/html

COPY composer.json composer.lock ./
RUN composer install \
      --no-dev \
      --prefer-dist \
      --no-interaction \
      --no-progress \
      --classmap-authoritative

COPY . .

RUN mkdir -p \
      uploads/pengaduan \
      /var/log/supervisor \
      /var/run \
      /var/lib/pengaduan/otel-queue \
    && chmod 700 /var/lib/pengaduan/otel-queue

COPY docker/nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY docker/supervisord.conf /etc/supervisor/conf.d/supervisord.conf
COPY docker/docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh

RUN chmod +x /usr/local/bin/docker-entrypoint.sh

ENV PHP_CLI_SERVER_WORKERS=4
ENV SSE_PORT=3001
ENV OTEL_LOG_QUEUE_DIR=/var/lib/pengaduan/otel-queue
ENV SSE_INTERNAL_URL=http://127.0.0.1:3001/internal/publish

EXPOSE 10000

ENTRYPOINT ["/usr/local/bin/docker-entrypoint.sh"]
