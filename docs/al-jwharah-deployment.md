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
curl --fail --silent --show-error -H 'Host: aljwharah.ai' http://127.0.0.1:5173/health
```

The configuration script refuses to overwrite `.env`, keeps both web and database services off public ports, and disables public registration. Configure an AI model using your own provider credentials. Never put them or the Cloudflare tunnel token in Git. Provision the owner through [account bootstrap](./self-host-accounts.md#installations-without-email), using the same Compose arguments as above. Preserve and back up the Postgres and data volumes. A model key is not needed for the health check.

## Connect Cloudflare without interrupting the current site

1. Verify the smoke path locally: sign in, start a browser session, run a terminal command, and successfully delegate a task. Confirm no anonymous account can register. Review the [Docker sandbox prerequisites](./self-host-docker-computers.md) before exposing the app.
2. On this host, [install and run a named Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/). Use a temporary hostname such as `preview.aljwharah.ai` with service `http://127.0.0.1:5173`; add it to `RAKAZO_ALLOWED_HOSTS` and `RAKAZO_EXTRA_AUTH_ORIGINS` if doing an authenticated preview, then recreate the web and API services. Keep the preview private.
3. Confirm HTTPS, the manifest, login, streaming replies, and the browser viewer through the tunnel. Save the existing apex and `www` website DNS record values for rollback.
4. Point only the website hostname(s) at the verified tunnel. Redirect `www.aljwharah.ai` to the apex if it is not already redirected. Do not change iCloud MX, SPF, DKIM or DMARC records. In Cloudflare, do not cache sign-in, API, or screen traffic.
5. Repeat the smoke path on the apex, including a mobile viewport. Roll back the website records if the health check or sign-in fails.

Keep WhatsApp and bot email disconnected until you have configured and verified the corresponding provider accounts; the existing domain's iCloud mail is independent of the bot.
