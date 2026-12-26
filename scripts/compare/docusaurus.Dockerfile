# Docusaurus: the classic starter. Its sample docs and its blog are taken out, with the links to the
# blog. Its homepage stays.
FROM node:26-trixie-slim@sha256:a74d637856659a6f5bb7e8e815a0c9c0be1901711ae0d0279c1e8a53e8d0c27e
ENV DOCUSAURUS_NO_UPDATE_NOTIFIER=true
RUN npx --yes create-docusaurus@3.10.2 site classic --javascript --package-manager npm \
  && rm -r /root/.npm
WORKDIR /site
RUN rm -r blog docs && mkdir docs && node -e '\
  const fs = require("fs"), file = "docusaurus.config.js"; \
  let text = fs.readFileSync(file, "utf8"); \
  const blog = text.indexOf("        blog: {"), theme = text.indexOf("        theme: {", blog); \
  if (blog < 0 || theme < 0) throw new Error("the starter changed"); \
  text = text.slice(0, blog) + "        blog: false,\n" + text.slice(theme); \
  text = text.replace(/\{to: .\/blog., label: .Blog., position: .left.\},/, "").replace(/\{\s*label: .Blog.,\s*to: .\/blog.,\s*\},/, ""); \
  if (/to: .\/blog/.test(text)) throw new Error("a link to the blog is left"); \
  fs.writeFileSync(file, text)'
