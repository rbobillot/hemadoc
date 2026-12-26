# Starlight: its starter. The sample pages go, and the sidebar that named them: without one,
# Starlight lists the folders itself.
FROM node:26-trixie-slim@sha256:a74d637856659a6f5bb7e8e815a0c9c0be1901711ae0d0279c1e8a53e8d0c27e
ENV ASTRO_TELEMETRY_DISABLED=1
RUN apt-get update -qq && apt-get install -y -qq --no-install-recommends ca-certificates && rm -r /var/lib/apt/lists/*
RUN npm create --yes astro@5.3.3 site -- --template starlight --yes --no-git --skip-houston --no-install \
  && rm -r /root/.npm
WORKDIR /site
RUN npm install --no-audit --no-fund --save-exact astro@7.5.3 @astrojs/starlight@0.43.4 \
  && rm -r /root/.npm
RUN rm -r src/content/docs && mkdir src/content/docs && node -e '\
  const fs = require("fs"), file = "astro.config.mjs"; \
  const text = fs.readFileSync(file, "utf8"), from = text.indexOf("sidebar: ["); \
  if (from < 0) throw new Error("the starter changed"); \
  let depth = 0, at = text.indexOf("[", from); \
  do { depth += text[at] === "[" ? 1 : text[at] === "]" ? -1 : 0; at++ } while (depth); \
  fs.writeFileSync(file, text.slice(0, from) + text.slice(at).replace(/^,/, ""))'
