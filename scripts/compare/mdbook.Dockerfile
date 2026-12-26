# mdBook: the released binary and `mdbook init`.
FROM debian:trixie-slim@sha256:faa19aad47c2bab02ff384beff2e98af8a452d6a089015a639b502e123d48979 AS get
RUN apt-get update -qq && apt-get install -y -qq --no-install-recommends ca-certificates curl
RUN curl -fsSL -o /tmp/mdbook.tar.gz https://github.com/rust-lang/mdBook/releases/download/v0.5.4/mdbook-v0.5.4-x86_64-unknown-linux-gnu.tar.gz \
  && echo '3f28de05dafca9d0f2eab99c662116b0e37b89b1d96a08f8f430b9eeae958cd7  /tmp/mdbook.tar.gz' | sha256sum -c - \
  && tar -xzf /tmp/mdbook.tar.gz -C /usr/local/bin mdbook

FROM debian:trixie-slim@sha256:faa19aad47c2bab02ff384beff2e98af8a452d6a089015a639b502e123d48979
COPY --from=get /usr/local/bin/mdbook /usr/local/bin/mdbook
WORKDIR /site
RUN mdbook init --title Benchmark --ignore none
