# Container health checks before release

A Node.js application can pass an HTTP test on a developer laptop and still fail in its container. This example tests the running image before any Docker Hub push. The same local image is tagged for release without a second build.

## Delivery path

```mermaid
flowchart TD
  A["Pull request or branch push"] --> B["Build the image once"]
  B --> C["Run as a non-root user"]
  C --> D["Check health, version and 404 handling"]
  D --> E{"Eligible branch push?"}
  E -->|Yes| F["Tag the tested image for Docker Hub"]
  E -->|No| G["Finish without publishing"]
```

The [workflow](.github/workflows/docker.yml) uses a read-only repository token. Pull requests run verification only. A push to main or master can publish the tested image when Docker Hub credentials are configured. Include `[no publish]` in a push commit message to run the checks without a release.

## Run locally with Docker Compose

Use Docker with the Compose plugin and Node.js 24 for the host-side tests. From a clean checkout, start both services, exercise the API and check the NGINX proxy.

```bash
docker compose up --build --wait
npm test
curl -fsS http://127.0.0.1:8080/health
docker compose ps
docker compose down
```

The [Dockerfile](Dockerfile) installs lockfile dependencies with npm ci, uses an unprivileged runtime user and checks health with Node's built-in fetch. Compose inherits the image health check. It keeps both host ports on loopback and waits for application health before starting NGINX.

## Run without Docker

```bash
npm ci --ignore-scripts
npm audit --omit=dev
npm start
```

Run `npm test` in a second terminal from the same directory. Stop the server with Ctrl+C.

| Request | Expected behavior |
| --- | --- |
| GET /health | HTTP 200, healthy status and nonnegative uptime |
| GET / | HTTP 200, package version and a valid timestamp |
| GET /does-not-exist | HTTP 404 |

## Diagnose a failure

If a test cannot connect, inspect `docker compose logs app` and check for a port conflict on 3000. When the backend is healthy but the proxy fails, inspect `docker compose logs nginx` and the upstream name in [nginx.conf](nginx.conf). The [HTTP test](test.js) checks the service contract. It does not measure production latency.

## Release and rollback

Configure DOCKER_USERNAME and DOCKER_PASSWORD as GitHub Actions secrets only for an authorized publisher. Use a scoped registry token. Check the branch and commit tags before promoting a release. Retain the previous known-good image digest for rollback. A successful test on a pull request makes no claim about Docker Hub delivery.

[Suffyan Ali](https://github.com/Suffyan-Ali) · [LinkedIn](https://www.linkedin.com/in/suffyanali)
