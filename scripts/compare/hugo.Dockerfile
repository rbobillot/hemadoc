# Hugo with the Book theme: the theme's own starter, its sample pages taken out. The starter reads
# the history with git, and needs the extended Hugo for its styles.
FROM debian:trixie-slim@sha256:faa19aad47c2bab02ff384beff2e98af8a452d6a089015a639b502e123d48979 AS get
RUN apt-get update -qq && apt-get install -y -qq --no-install-recommends ca-certificates curl
RUN curl -fsSL -o /tmp/hugo.tar.gz https://github.com/gohugoio/hugo/releases/download/v0.173.1/hugo_extended_0.173.1_linux-amd64.tar.gz \
  && echo '0cc7262712d5e0da6a391c2d50d5aad54c49a7a42cb5e26c34a0ff7621eb3ab7  /tmp/hugo.tar.gz' | sha256sum -c - \
  && tar -xzf /tmp/hugo.tar.gz -C /usr/local/bin hugo
RUN mkdir -p /site/themes/hugo-book \
  && curl -fsSL https://github.com/alex-shpak/hugo-book-starter/archive/fe24b54f0c0f25343e011d97e4dbfb2d6bd637fd.tar.gz | tar -xz --strip-components=1 -C /site \
  && curl -fsSL https://github.com/alex-shpak/hugo-book/archive/c3319fd7fa8fa18f8f2c3dcaa4f7193652f88b15.tar.gz | tar -xz --strip-components=1 -C /site/themes/hugo-book \
  && rm -r /site/content && mkdir /site/content

FROM debian:trixie-slim@sha256:faa19aad47c2bab02ff384beff2e98af8a452d6a089015a639b502e123d48979
RUN apt-get update -qq && apt-get install -y -qq --no-install-recommends git libstdc++6 && rm -r /var/lib/apt/lists/*
COPY --from=get /usr/local/bin/hugo /usr/local/bin/hugo
COPY --from=get /site /site
WORKDIR /site
