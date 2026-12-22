# Landing SSR

With Docker and the Compose plugin running, start the landing stack from the
workspace root.

```sh
npm exec -- nx run landing-mf-host-ssr:docker-compose-up
```

The Docker build and up targets select the `local` configuration by default. Compare
the [local defaults](.env.local) with the [UAT profile](.env.uat) when
setting up another environment. Both profiles list the image versions and
network settings used by Compose.

Caddy serves [https://localhost](https://localhost) via port 443 on loopback.
TCP serves HTTPS and UDP serves HTTP/3. Nx builds the SSR server, renderer,
browser assets, and the static Docs build before Compose packages them into
the Bun image. Hono redirects `/docs` to `/docs/` and serves the generated
articles and assets from the Docs directory. The Markdown versions are served
as `text/markdown` under `/docs/assets/md/`, starting at `/docs/assets/md/index.md`.

The SSR build depends on `documentation-mf-remote:build-md`, which selects the
default `hosted` configuration. Docker copies only
`dist/apps/documentation-mf-remote/hosted/` into the image.
The hosted Docs build writes `redirects.json` from its published routes and
[legacy article paths](../documentation-mf-remote/legacy-article-paths.ts).
Hono loads the lookup table once at startup. Moved articles and explicit index
filenames return HTTP 308 with the original query. The browser keeps the
original fragment unless the destination specifies a section.

The hosted Docs sitemap includes the homepage and `/playground`. Hono
serves it at `/sitemap.xml` and redirects `/docs/sitemap.xml` there. The
[robots file](../landing-mf-host/src/robots.txt) advertises the sitemap and the
agent guide at `/docs/llms.txt`. Hono redirects `/llms.txt` to the guide.

`/playground` serves an introduction with links to example specifications and
guides. With JavaScript enabled, the router opens the 1Password example.
Individual sessions at `/playground/:specUrl` return `X-Robots-Tag: noindex`.
Allow crawlers to fetch these URLs so they can read the header.

- Run `npm exec -- nx run landing-mf-host-ssr:docker-compose-build` to build
  the image without starting containers.
- Pass `--detached` to leave the stack running in the background. Stop it with
  `docker compose --env-file apps/landing-mf-host-ssr/.env.local -f apps/landing-mf-host-ssr/docker-compose.yml down`.

## Deploy to UAT

The [alpha workflow](../../.github/workflows/release-alpha.yml) runs on pushes to
`master` and can also be started manually for `master`. One job prepares the release, builds the apps and
libraries, and uploads the build artifacts. When Nx creates a release commit,
the job stages the versioned packages and their aliases from the same checkout.
The alpha version includes the workflow run number. A retry checks the contents
of any tarballs already in the staging queue. The job then deploys to UAT
and compares its public HTTPS build manifest with the local build.
The workflow updates the two private UAT image tags and pulls them over SSH
as `codegena-deploy`. The VM runs rootless Docker Compose and keeps its Caddy
certificates across deployments. The executor resolves the references in the
[UAT profile](.env.uat) using values GitHub Actions supplies. Local development
uses the [local profile](.env.local).

Add these GitHub Actions secrets before running the workflow.

| Secret | Value |
| --- | --- |
| `NPM_REGISTRY` | npm registry URL for staged alpha packages |
| `NPM_TOKEN` | Token permitted to list staged packages and stage new versions |
| `UAT_IP_ADDRESS` | Public UAT IP address |
| `UAT_SSR_IMAGE` | Fully qualified SSR image reference with the UAT tag |
| `UAT_CADDY_IMAGE` | Fully qualified Caddy image reference with the UAT tag |
| `UAT_REGISTRY_USERNAME` | Username with push access to the registry for both images |
| `UAT_REGISTRY_TOKEN` | Token with push access to that registry |
| `UAT_REGISTRY_PULL_CONFIG` | Docker `config.json` with read-only access |
| `CLEAR_REGISTRY_SNIPPET_LANDING` | Private Bash hook for UAT registry cleanup on the release runner |
| `DEPLOY_SNIPPET_LANDING` | Full Bash deployment script, including its line breaks |
| `UAT_SSH_HOST` | SSH hostname or IP address for the deployment VM |
| `UAT_SSH_PRIVATE_KEY` | Dedicated Ed25519 private key for `codegena-deploy` |
| `UAT_SSH_KNOWN_HOSTS` | Verified SSH host key for `UAT_SSH_HOST`, in `known_hosts` format |

To rotate the deployment key, generate a dedicated pair with
`ssh-keygen -t ed25519 -N '' -f ~/.ssh/codegena-uat-deploy`. Install the
`.pub` key in the deploy account's `authorized_keys` with the `restrict`
option and replace the private-key secret. Verify a changed server key
through the VM console before replacing the known-hosts secret.

The workflow reads the deployment script from `DEPLOY_SNIPPET_LANDING`.
Use the private copy at `~/.config/codegena/deploy-snippet-landing.sh` to
set that GitHub secret.

Immediately before each UAT image push, the release job runs
`CLEAR_REGISTRY_SNIPPET_LANDING` to verify the running images and reclaim
unused storage. If cleanup fails, the job stops before pushing either image.

For an intentional UAT deployment through act, keep the matching secrets in
`~/.config/codegena/.env.uat.secrets` and follow the
[act guide](../../.agents/skills/gh-act/SKILL.md).

Caddy obtains a short-lived Let's Encrypt certificate for the UAT IP address.
The [UAT profile](.env.uat) serves `codegena.dev`. Point its DNS to the VM so
Caddy can obtain a public certificate for the domain.
After deployment, check `/manifest.webmanifest` over HTTPS on both addresses.
Allow TCP and UDP 443 through the VM's firewall for HTTPS and HTTP/3.
Rootless Docker needs permission to publish port 443.
[Docker's rootless port setup](https://docs.docker.com/engine/security/rootless/tips/#exposing-privileged-ports)

## Local certificate

After the first start, export Caddy's local root certificate.

```sh
docker compose --env-file apps/landing-mf-host-ssr/.env.local -f apps/landing-mf-host-ssr/docker-compose.yml cp \
  caddy:/data/caddy/pki/authorities/local/root.crt ./landing-caddy-root.crt
curl --cacert ./landing-caddy-root.crt https://localhost/
```

To open the site in a browser, import the exported certificate into the
browser's trust store or the system trust store it uses.
The `caddy-data` volume keeps the certificate authority across restarts.

## Caching

Caddy uses [cache-handler](https://github.com/caddyserver/cache-handler) to keep
public Landing and Docs HTML in memory for 60 seconds. A repeated GET can
return `Cache-Status: Souin; hit`. Requests with a query string, authorization
or a byte range bypass this cache. Redirects and errors use `no-store`.

Cache entries expire automatically. Compose restarts Caddy when it updates the
SSR service, clearing the previous release's pages. Hono returns the full
server-rendered home page on every request it receives.

Caddy compresses eligible responses with Zstandard or gzip. Browsers revalidate
HTML, the service worker, the Docs startup script, federation entries and
manifests. Content-hashed static files have a one-year immutable lifetime.

## Security

Caddy sets HSTS, MIME sniffing protection, and a referrer policy. Browsers that
honor HSTS on localhost may upgrade other HTTP ports on that hostname.

The HTML policy blocks framing and restricts script downloads to the same
origin. It allows Zod and TypeGPU to compile code, inline styles for Emotion
and Monaco, and embedded font data for documentation.
[OWASP HTTP security headers](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html)

Both services run as non-root users with read-only root filesystems. Caddy
stores certificates in the writable data volume.

The image rebuilds Caddy 2.11.9 with the upstream Smallstep update that
removes Go JOSE v3 and selects `golang.org/x/net` v0.62.0.
[Caddy dependency fixes](https://github.com/caddyserver/caddy/pull/8368)

The build also uses OpenTelemetry Logs SDK v1.47.0 for CVE-2026-128085
and `golang.org/x/crypto` v0.59.0, which moves OpenPGP out of the
module affected by GO-2026-5932. The builder stage includes the pinned cache
module alongside these fixes.
[OpenTelemetry advisory](https://github.com/open-telemetry/opentelemetry-go/security/advisories/GHSA-q7gw-24fr-5p69)
· [Go advisory](https://pkg.go.dev/vuln/GO-2026-5932)

To refresh the base images and Alpine packages, run this command after
building the SSR artifacts.

```sh
docker compose --env-file apps/landing-mf-host-ssr/.env.local -f apps/landing-mf-host-ssr/docker-compose.yml build --pull --no-cache
```
