# Visit counter (Cloudflare Worker)

The footer on the site shows a **total** visit count. It is served by this small
first-party Worker, not by a third-party analytics service.

- `GET /hit` — counts this visitor **once per UTC day** and returns the total.
- `GET /` or `/peek` — returns the total without counting (health check).
- Responses: `{ "visits": 123, "counted": true|false }`.

Live endpoint: `https://elevator-faq-counter.antbastakis.workers.dev` (account
`antbastakis@gmail.com`, workers.dev subdomain `antbastakis`). It is already wired
into `VISITS_ENDPOINT` in [`../site/assets/js/app.js`](../site/assets/js/app.js).

The aggregate lives in one SQLite-backed Durable Object (`VisitCounter`). The Worker
never stores IP addresses: it keeps a SHA-256 hash of `IP + UTC day + VISITOR_SALT`
only for the current day and deletes it when the day rolls over. No cookies, no
accounts, no third-party requests from the browser.

## Deploy with Wrangler

Requires Node.js ≥ 18.

```sh
cd counter
npx wrangler login                # once
npx wrangler secret put VISITOR_SALT   # paste a long random value, e.g. openssl rand -hex 32
npx wrangler deploy
```

`wrangler.toml` already binds `COUNTER` to `VisitCounter`, applies the
`new_sqlite_classes` migration and allows `https://antbastakis-bit.github.io`.
The Worker URL is `https://elevator-faq-counter.<your-subdomain>.workers.dev`.

Then set `VISITS_ENDPOINT` in [`../site/assets/js/app.js`](../site/assets/js/app.js)
to `https://elevator-faq-counter.<your-subdomain>.workers.dev/hit`.

## Deploy through the dashboard (no Node)

1. **Workers & Pages → Create → Worker**, name it `elevator-faq-counter`, paste
   `worker.js` into the editor, deploy.
2. **Settings → Variables and Secrets**:
   - add a secret `VISITOR_SALT` with a long random value;
   - add a plain-text variable `ALLOWED_ORIGINS` = `https://antbastakis-bit.github.io`.
3. **Settings → Bindings → Add → Durable Object**: variable name `COUNTER`, class
   `VisitCounter`. The dashboard provisions a SQLite namespace automatically.
4. Open `https://elevator-faq-counter.<your-subdomain>.workers.dev/` — it should answer
   `{"visits":0,"counted":false}`.

## Deploy through the REST API (no Node)

Useful on machines without Node. Replace the placeholders.

```sh
ACCOUNT_ID=<account id>
API_TOKEN=<token with Workers Scripts:Edit>
SALT=<long random value>

cat > metadata.json <<JSON
{
  "main_module": "worker.js",
  "compatibility_date": "2026-11-01",
  "bindings": [
    { "type": "durable_object_namespace", "name": "COUNTER", "class_name": "VisitCounter" },
    { "type": "plain_text", "name": "ALLOWED_ORIGINS", "text": "https://antbastakis-bit.github.io" },
    { "type": "secret_text", "name": "VISITOR_SALT", "text": "$SALT" }
  ],
  "migrations": [{ "tag": "v1", "new_sqlite_classes": ["VisitCounter"] }]
}
JSON

curl -X PUT "https://api.cloudflare.com/client/v4/accounts/$ACCOUNT_ID/workers/scripts/elevator-faq-counter" \
  -H "Authorization: Bearer $API_TOKEN" \
  -F "metadata=@metadata.json;type=application/json" \
  -F "worker.js=@worker.js;type=application/javascript+module"
```

If the `workers.dev` subdomain is not enabled yet:

```sh
curl -X PUT "https://api.cloudflare.com/client/v4/accounts/$ACCOUNT_ID/workers/subdomain" \
  -H "Authorization: Bearer $API_TOKEN" \
  -H "Content-Type: application/json" \
  --data '{"subdomain":"<your-subdomain>"}'
```

Test it (the `Origin` header simulates the browser):

```sh
curl "https://elevator-faq-counter.<your-subdomain>.workers.dev/"
curl -H "Origin: https://antbastakis-bit.github.io" \
  "https://elevator-faq-counter.<your-subdomain>.workers.dev/hit"
```

## Notes

- **Free tier**: Workers Free includes 100,000 Durable Object requests per day, far
  above what this site needs. If the Worker is unavailable the site hides the row
  instead of showing a wrong number.
- **CORS** only allows the origins in `ALLOWED_ORIGINS`; add a custom domain there if
  one is ever used (an origin has no path). CORS is a browser policy, not a secret —
  anyone can call the public URL from a script. The daily hash prevents refresh spam
  from inflating the total, but this is not an analytics product.
- **Reset** the total by deleting the Worker/its Durable Object namespace and
  redeploying (this wipes the stored count), or by clearing the Durable Object storage
  from the dashboard.
- **Local preview**: set `VISITS_ENDPOINT` in `app.js` to the deployed URL and add
  `http://localhost:4321` to `ALLOWED_ORIGINS` if you want the row to appear locally.
  Otherwise it stays hidden, which is the intended production-safe fallback.
