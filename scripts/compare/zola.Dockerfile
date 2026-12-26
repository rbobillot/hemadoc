# Zola with the Goyo theme, set up as its README says. tools.mjs writes the configuration.
FROM debian:trixie-slim@sha256:faa19aad47c2bab02ff384beff2e98af8a452d6a089015a639b502e123d48979 AS get
RUN apt-get update -qq && apt-get install -y -qq --no-install-recommends ca-certificates curl
RUN curl -fsSL -o /tmp/zola.tar.gz https://github.com/getzola/zola/releases/download/v0.23.6/zola-v0.23.6-x86_64-unknown-linux-gnu.tar.gz \
  && echo '8f5132b3522412d04e395e0b25f6d68613ad272a873e54a2b3ebf664873024a4  /tmp/zola.tar.gz' | sha256sum -c - \
  && tar -xzf /tmp/zola.tar.gz -C /usr/local/bin zola
RUN mkdir -p /site/themes/goyo && curl -fsSL https://github.com/hahwul/goyo/archive/53b32186fe6035c6adceea13f96abe1f02453eb8.tar.gz | tar -xz --strip-components=1 -C /site/themes/goyo

FROM debian:trixie-slim@sha256:faa19aad47c2bab02ff384beff2e98af8a452d6a089015a639b502e123d48979
COPY --from=get /usr/local/bin/zola /usr/local/bin/zola
COPY --from=get /site /site
RUN apt-get update -qq && apt-get install -y -qq --no-install-recommends ca-certificates && rm -r /var/lib/apt/lists/*
WORKDIR /site
