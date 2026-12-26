# VitePress: its package alone. tools.mjs writes the configuration that `vitepress init` would, which
# also has to list every page in the sidebar.
FROM node:26-trixie-slim@sha256:a74d637856659a6f5bb7e8e815a0c9c0be1901711ae0d0279c1e8a53e8d0c27e
WORKDIR /site
RUN npm init -y > /dev/null && npm pkg set type=module && npm add --no-audit --no-fund -D vitepress@1.6.4 && rm -r /root/.npm
