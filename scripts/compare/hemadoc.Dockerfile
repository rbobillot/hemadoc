# hemadoc from this checkout, built as for a release (see ../../Dockerfile). The context is the root
# of the repository.
FROM debian:trixie-slim@sha256:faa19aad47c2bab02ff384beff2e98af8a452d6a089015a639b502e123d48979 AS build
RUN apt-get update -qq && apt-get install -y -qq --no-install-recommends ca-certificates clang curl git lld
WORKDIR /src
COPY scripts/install-blood scripts/
RUN scripts/install-blood
ENV PATH=/root/.blood/bin:$PATH BLOOD_CPU=generic BLOOD_NO_RELR=1
COPY workspace.blood package.lock ./
COPY content content
COPY core core
COPY theme theme
COPY app app
COPY playground playground
COPY examples/blood-theme examples/blood-theme
RUN blood pkg fetch && blood build hemadoc.app.main -o /hemadoc

FROM debian:trixie-slim@sha256:faa19aad47c2bab02ff384beff2e98af8a452d6a089015a639b502e123d48979
COPY --from=build /hemadoc /usr/local/bin/hemadoc
WORKDIR /site
