# MkDocs Material: `mkdocs new`, with the theme named as its "Getting started" says.
FROM python:3.14-slim-trixie@sha256:6d1ef73b35eb9aa9e2e268517bc82e2e8ec7a74dbac397b46c70b020331084d0
RUN pip install --no-cache-dir --disable-pip-version-check mkdocs==1.6.1 mkdocs-material==9.8.3
WORKDIR /site
RUN mkdocs new . && printf 'theme:\n  name: material\n' >> mkdocs.yml && rm docs/index.md
