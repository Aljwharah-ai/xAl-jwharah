# Deploy Al jwharah

The agent web app at **aljwharah.ai** is built from this repository's `main`. The website alone is not the agent: the app needs the API, worker, persistent Postgres, and a computer runtime. The old published app images and the old marketing site are not the deployment target.

## Run the source build on a persistent Linux host

Use a Linux server you control with Docker Engine and the Compose plugin. The runtime starts sandbox containers; reserve extra memory and disk for browser sessions and the build.

```sh
git clone --depth 1 --branch main https://github.com/Aljwharah-ai/xAl-jwharah.git
cd xAl-jwharah
bash infra/compose/configure-aj.sh
docker compose --env-file .env -f infra/compose/docker-compose.yml up -d --build
docker compose --env-file .env -f infra/compose/docker-compose.yml ps
curl --fail --silent --show-error -H 'Host: aljwharah.ai' http://127.0.0.1:5173/api/auth/capabilities
```

The configuration script refuses to overwrite `.env`, keeps both web and database services off public ports, and disables public registration. Configure an AI model using your own provider credentials. Never put them or the Cloudflare tunnel token in Git. Provision the owner through [account bootstrap](./self-host-accounts.md#installations-without-email), using the same Compose arguments as above. Preserve and back up the Postgres and data volumes. A model key is not needed for the health check.

## Run the source build on Railway

- Import **Aljwharah-ai/xAl-jwharah**, use `main` and the repository root, and build `infra/railway/Dockerfile`. On new services, set `RAILWAY_DOCKERFILE_PATH=infra/railway/Dockerfile` and set the health check to `/api/auth/capabilities` in the service settings; legacy services can read `railway.json`. Do not use a stock image.
- Attach a private PostgreSQL service and set `DATABASE_URL`. Prefer separate migration-owner and restricted runtime database roles; see [database roles](./self-host-configuration.md#database-roles).
- Mount persistent storage at `/data`, use one app replica, and keep the app service awake. Set the service variable `PORT=5173` and public target port to 5173.
- Set `BETTER_AUTH_URL`, `WEB_ORIGIN` and `API_URL` to the deployment's verified HTTPS origin. Set `RAKAZO_ALLOWED_HOSTS` to a comma-separated list including `healthcheck.railway.app` and your deployment hostname.
- Set independent secret values for `BETTER_AUTH_SECRET`, `ENCRYPTION_KEY`, `SCREEN_PROXY_SECRET`, and the private `OWNER_PASSWORD` (at least 16 characters), plus `OWNER_EMAIL`. Enter secrets in service variables only. Startup migrates the database, provisions the private owner, and waits for internal API readiness.
- For Railway computers, create a **separate empty environment**, without duplicating the application or database. In project **Settings → Tokens**, create a project token scoped to this sandbox environment (not the app environment). In the app service's environment, set `SANDBOX_PROVIDER=railway`, `RAKAZO_RAILWAY_SANDBOX_ENVIRONMENT_ID` to the standalone environment ID, and `RAKAZO_RAILWAY_SANDBOX_TOKEN` to the scoped project token. Startup rejects a missing half of this configuration and never creates environments in this mode. Do not use the production or workspace token for this mode. See [Railway sandbox auth](https://docs.railway.com/sandboxes#authentication).
- Existing `RAILWAY_API_TOKEN` deployments keep the legacy auto-provisioning behavior when neither scoped setting is supplied. `SANDBOX_PROVIDER=none` starts a sign-in-only preview without computer credentials. The Railway computer supports agent shell commands and graphical browser sessions; it does not provide a user-interactive PTY. Trial limits and idle timeouts still apply.
- For a temporary Railway domain, set `VITE_AJ_PUBLIC_LANDING=true` before building to use the branded routes: `/` opens the authenticated chat workspace, and `/about` is the public product page. Keep `VITE_AJ_WINDOWS_DOWNLOAD_URL` unset until a verified installer is available. Both are public build-time settings.
- Confirm `GET /api/auth/capabilities` returns JSON, reports `registrationOpen: false`, and is reachable without an account. A success at `/` alone does not verify the API. Configure an authorized model and verify that one real chat task can open the browser, use the shell, and delegate work before changing production DNS.

## Connect Cloudflare without interrupting the current site

1. Verify the smoke path locally: sign in, start a browser session, run a terminal command, and successfully delegate a task. Confirm no anonymous account can register. Review the [Docker sandbox prerequisites](./self-host-docker-computers.md) before exposing the app.
2. On this host, [install and run a named Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/). Use a temporary hostname such as `preview.aljwharah.ai` with service `http://127.0.0.1:5173`; add it to `RAKAZO_ALLOWED_HOSTS` and `RAKAZO_EXTRA_AUTH_ORIGINS` if doing an authenticated preview, then recreate the web and API services. Keep the preview private.
3. Confirm HTTPS, the manifest, login, streaming replies, and the browser viewer through the tunnel. Save the existing apex and `www` website DNS record values for rollback.
4. Point only the website hostname(s) at the verified tunnel. Redirect `www.aljwharah.ai` to the apex if it is not already redirected. Do not change iCloud MX, SPF, DKIM or DMARC records. In Cloudflare, do not cache sign-in, API, or screen traffic.
5. Repeat the smoke path on the apex, including a mobile viewport. Roll back the website records if the health check or sign-in fails.

Keep WhatsApp and bot email disconnected until you have configured and verified the corresponding provider accounts; the existing domain's iCloud mail is independent of the bot.
