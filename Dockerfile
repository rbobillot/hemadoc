# The image holds the hemadoc binary and the C library, no shell and no package manager.
FROM debian:trixie-slim@sha256:faa19aad47c2bab02ff384beff2e98af8a452d6a089015a639b502e123d48979 AS build
RUN apt-get update -qq && apt-get install -y -qq --no-install-recommends ca-certificates clang curl git lld
WORKDIR /src
COPY scripts/install-blood scripts/
RUN scripts/install-blood
ENV PATH=/root/.blood/bin:$PATH
COPY workspace.blood package.lock ./
COPY content content
COPY core core
COPY theme theme
COPY app app
# Members of the workspace, which the build reads.
COPY playground playground
COPY examples/blood-theme examples/blood-theme
# The image runs on other machines than the one that builds it.
ENV BLOOD_CPU=generic
# The release attaches this binary. With RELR relocations it would need glibc 2.36, not 2.34.
ENV BLOOD_NO_RELR=1
RUN blood pkg fetch && blood build hemadoc.app.main -o /hemadoc

FROM gcr.io/distroless/base-debian13@sha256:923cd61432dc06a56a66d41059814c462411d341c2e5aec92f3f281667a6dd69
COPY --from=build /hemadoc /usr/local/bin/hemadoc
# Links the package to the repository on GitHub.
LABEL org.opencontainers.image.source=https://github.com/rbobillot/hemadoc
LABEL org.opencontainers.image.licenses=MIT
WORKDIR /repo
ENTRYPOINT ["/usr/local/bin/hemadoc"]
CMD ["build"]
