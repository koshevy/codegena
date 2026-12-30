ARG VERDACCIO_IMAGE=verdaccio/verdaccio
ARG NODE_IMAGE=node

FROM ${VERDACCIO_IMAGE} AS registry
USER root
RUN apk upgrade --no-cache
RUN rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx
COPY apps/cli-delivery-e2e/verdaccio/config.yaml /verdaccio/conf/config.yaml
USER 10001

FROM ${NODE_IMAGE} AS workspace
ARG NPM_VERSION
RUN apk upgrade --no-cache \
  && npm install --global --ignore-scripts --no-audit --no-fund "npm@$NPM_VERSION" \
  && npm cache clean --force
ARG TYPESCRIPT_5_VERSION
ARG TYPESCRIPT_6_VERSION
ARG TYPESCRIPT_7_VERSION
RUN <<'SH'
set -eu
for version in "$TYPESCRIPT_5_VERSION" "$TYPESCRIPT_6_VERSION" "$TYPESCRIPT_7_VERSION"; do
  set -- "typescript@$version"
  if [ "$version" = "$TYPESCRIPT_7_VERSION" ]; then
    # npm may omit a failed optional download, but TypeScript 7 needs this binary.
    set -- "$@" "@typescript/typescript-linux-$(node -p 'process.arch')@$version"
  fi
  compiler="/opt/typescript/$version"
  npm install --prefix "$compiler" --ignore-scripts --no-audit --no-fund "$@"
  "$compiler/node_modules/.bin/tsc" --version
done
npm cache clean --force
SH
RUN apk add --no-cache openssl
COPY dist/oas3-core/ /opt/packages/oas3-core/
COPY dist/oas3-typescript/ /opt/packages/oas3-typescript/
COPY dist/oas3-typescript-plugin-ajv/ /opt/packages/oas3-typescript-plugin-ajv/
COPY dist/playground-ui/ /opt/packages/playground-ui/
COPY dist/graph-core/ /opt/packages/graph-core/
COPY dist/graph-search-core/ /opt/packages/graph-search-core/
COPY dist/graph-search-ui/ /opt/packages/graph-search-ui/
COPY dist/graph-ui/ /opt/packages/graph-ui/
COPY dist/notification-ui-core/ /opt/packages/notification-ui-core/
COPY dist/pwa/ /opt/packages/pwa/
COPY dist/ui-analytics/ /opt/packages/ui-analytics/
COPY dist/ui-theme/ /opt/packages/ui-theme/
COPY dist/ui-unified/ /opt/packages/ui-unified/
WORKDIR /opt/e2e
ARG CLI_E2E_PACKAGE_VERSION
COPY apps/cli-delivery-e2e/docker-files/cli-consumer/stage-publication-packages.mjs.template ./stage-publication-packages.mjs
RUN node stage-publication-packages.mjs "$CLI_E2E_PACKAGE_VERSION"
COPY apps/cli-delivery-e2e/docker-files/.npmrc /home/node/.npmrc
COPY apps/cli-delivery-e2e/docker-files/consumers/ ./templates/
COPY --chown=node:node apps/cli-delivery-e2e/docker-files/cli-consumer/render-single-file.mjs.template /tmp/cli-consumer/render-single-file.mjs
COPY --chown=node:node apps/cli-delivery-e2e/docker-files/ajv-validator-consumers/ ./ajv-validator-consumers/
COPY packages/oas3-example-specs/specifications/ ./shared-specifications/
COPY --chown=node:node apps/cli-delivery-e2e/docker-files/cli-consumer/serve-graph.mjs.template /tmp/cli-consumer/serve-graph.mjs
COPY apps/cli-delivery-e2e/docker-files/cli-consumer/with-schema-url.mjs.template /tmp/cli-consumer/with-schema-url.mjs
COPY apps/cli-delivery-e2e/docker-files/specifications/ ./specifications/
COPY dist/apps/playground-mf-remote/specifications/pet-store.json ./specifications/
COPY dist/apps/playground-mf-remote/specifications/one-password.json ./specifications/
COPY dist/apps/playground-mf-remote/specifications/github.json ./specifications/
USER node
RUN <<'SH'
set -eu
mv ajv-validator-consumers/check-graph-relations.mjs.template \
  ajv-validator-consumers/check-graph-relations.mjs
for template in templates/*/*/; do
  specification="$(basename "$template")"
  import_form="$(basename "$(dirname "$template")")"
  consumer="/tmp/consumers/$specification/$import_form"
  mkdir -p "$consumer"
  ln -s ../generated "$consumer/generated"
  for fixture in "${template}"*.ts.template; do
    cp "$fixture" "$consumer/$(basename "${fixture%.template}")"
  done
  cp templates/tsconfig.json.template "$consumer/tsconfig.json"
  cp templates/tsconfig.invalid.json.template "$consumer/tsconfig.invalid.json"
done
SH
CMD for package in /opt/packages/*; do \
    npm publish "$package" --tag e2e --ignore-scripts --loglevel=warn || exit 1; \
  done \
  && touch "$INIT_COMPLETE_FILE" \
  && exec tail -f /dev/null

# TypeScript 6 is JavaScript and can be installed on the build platform.
FROM --platform=$BUILDPLATFORM ${NODE_IMAGE} AS windows-compiler
ARG NPM_VERSION
ARG TYPESCRIPT_6_VERSION
RUN npm install --prefix /opt --ignore-scripts --no-audit --no-fund \
  "typescript@${TYPESCRIPT_6_VERSION:?}" "npm@${NPM_VERSION:?}"
FROM ubuntu:22.04 AS workspace-windows
ARG WIN_NODE_VERSION
ARG WINE_NODE_DIST_DIR
ENV WINEDEBUG=-all \
    WINEDLLOVERRIDES="mscoree,mshtml=" \
    NPM_CONFIG_AUDIT=false \
    NPM_CONFIG_FUND=false
RUN apt-get update \
  && apt-get upgrade -y \
  && apt-get install -y --no-install-recommends ca-certificates curl unzip \
  && mkdir -p /etc/apt/keyrings \
  && curl -fsSLo /etc/apt/keyrings/winehq-archive.key \
    https://dl.winehq.org/wine-builds/winehq.key \
  && curl -fsSLo /etc/apt/sources.list.d/winehq-jammy.sources \
    https://dl.winehq.org/wine-builds/ubuntu/dists/jammy/winehq-jammy.sources \
  && dpkg --add-architecture i386 \
  && apt-get update \
  && apt-get install -y --no-install-recommends winehq-stable \
  && rm -rf /var/lib/apt/lists/*
WORKDIR /opt
RUN node_archive="node-v${WIN_NODE_VERSION}-win-x64.zip" \
  && node_release="https://nodejs.org/dist/v${WIN_NODE_VERSION}" \
  && curl -fsSLO "$node_release/$node_archive" \
  && curl -fsSLO "$node_release/SHASUMS256.txt" \
  && grep -F "  $node_archive" SHASUMS256.txt | sha256sum -c - \
  && unzip -q "$node_archive" \
  && mv "${node_archive%.zip}" "$WINE_NODE_DIST_DIR" \
  && rm "$node_archive" SHASUMS256.txt \
  && rm -rf "$WINE_NODE_DIST_DIR/node_modules/npm"
COPY --from=windows-compiler /opt/node_modules/npm ${WINE_NODE_DIST_DIR}/node_modules/npm
WORKDIR /opt/e2e
COPY dist/apps/playground-mf-remote/specifications/one-password.json ./
COPY packages/oas3-example-specs/specifications/pet-store.json ./
COPY apps/cli-delivery-e2e/docker-files/ajv-validator-consumers/pet-store/valid.ts.template ./check-pet-guard.ts
COPY apps/cli-delivery-e2e/docker-files/consumers/05-root-named/one-password/valid.ts.template ./valid.ts
COPY apps/cli-delivery-e2e/docker-files/consumers/tsconfig.json.template ./tsconfig.json
COPY --chmod=0755 <<'SH' /usr/local/bin/node
#!/bin/sh
exec wine cmd /c "cd /d ${WIN_WORKDIR} && ${WIN_NODE_DIR}\\node.exe" "$@"
SH
COPY --chmod=0755 <<'SH' /usr/local/bin/npx
#!/bin/sh
exec wine cmd /c "set PATH=${WIN_NODE_DIR};%PATH% && cd /d ${WIN_WORKDIR} && ${WIN_NODE_DIR}\\node.exe" \
  "${WIN_NODE_DIR}\\node_modules\\npm\\bin\\npx-cli.js" "$@"
SH
COPY --chmod=0755 <<'SH' /entrypoint.sh
#!/bin/sh
set -eu

rm -f "$WIN_INIT_COMPLETE_FILE"
mkdir -p "$WINEPREFIX"
cp -r /opt/wineprefix_template/. "$WINEPREFIX"
wineserver -p
wine cmd /c "xcopy ${WIN_NODE_FROM_DIR} ${WIN_NODE_DIR} /e /i /h /q /y"
wine cmd /c "xcopy Z:\\opt\\e2e ${WIN_WORKDIR} /e /i /q /y"
node --version
touch "$WIN_INIT_COMPLETE_FILE"
exec tail -f /dev/null
SH
ENV WINEARCH=wow64 \
    XDG_RUNTIME_DIR=/tmp/wine-runtime \
    NPM_CONFIG_PROGRESS=false
RUN install -d -m 0700 "$XDG_RUNTIME_DIR" \
  && export WINEPREFIX=/opt/wineprefix_template \
  && wineboot --init \
  && wine reg add 'HKCU\Software\Wine\Drivers' /v Graphics /t REG_SZ /d null /f \
  && winecfg -v win10 \
  && wineserver -w
COPY --from=windows-compiler /opt/node_modules/typescript /opt/typescript
ENTRYPOINT ["/entrypoint.sh"]
