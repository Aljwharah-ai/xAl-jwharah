# Al jwharah guest chat

The guest UI is available on Aj-branded web hosts even when account sign-in is unavailable. This
separate Worker accepts a single text prompt and can answer with Workers AI. It does not read
accounts, cookies, chat history, private files, or NVIDIA credentials, and cannot run commands,
browse, or delegate. It stores only the daily counters keyed by HMAC; it does not store messages.
The UI keeps a temporary transcript but only sends the current message to the model.

The checked-in configuration is disabled and has no public route. Before enabling it:

1. Verify the Cloudflare Workers plan and its hard free-tier limits. Do not upgrade it just to
   switch on guest preview. Deploy this Worker with the same SQLite migration tag if updating it.
2. Set a fresh random `QUOTA_PEPPER` through the Worker secret store. Add only your exact frontend
   origins to `AJ_GUEST_ORIGINS` and select a Worker route. Public clients can still spoof Origin
   outside browsers; the independent budget limit is 40 requests globally and 8 per visitor
   network per UTC day. Add an abuse challenge before raising these limits.
3. Set `AJ_GUEST_ENABLED=true` only on this Worker. Verify `GET /api/aj/guest` returns
   `{"enabled":true}` and run a short authorized coding request with no private data. Verify
   rejected origins and exhausted quota before linking the frontend.
4. Set the public build argument `VITE_AJ_GUEST_ENDPOINT` to the exact HTTPS route and add its
   origin to the web service's comma-separated `RAKAZO_CSP_CONNECT_SRC` without removing existing
   entries. Rebuild and verify the live root with no existing account session. To stop calls,
   set `AJ_GUEST_ENABLED=false` or disable the Worker route.

Run handler contract tests with `node --test infra/cloudflare/aj-guest/handler.test.mjs`.
