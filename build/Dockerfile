# BananaOS derleme imajı
# Kullanım: bash build-docker.sh  (Docker Desktop / Linux Docker gerekir)
FROM debian:bookworm

ENV DEBIAN_FRONTEND=noninteractive \
    LC_ALL=C.UTF-8 \
    LANG=C.UTF-8

RUN apt-get update && apt-get install -y --no-install-recommends \
        live-build \
        git \
        ca-certificates \
        curl \
        xz-utils \
        sudo \
        rsync \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /src/live-build
COPY live-build/ /src/live-build/

CMD ["bash", "build.sh"]
