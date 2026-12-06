/**
 * Total-visit counter for the Elevator FAQ site.
 *
 * One Durable Object (SQLite) holds the aggregate. No cookies, no accounts, no
 * third-party analytics, and no IP addresses are stored: the Worker hashes
 * `CF-Connecting-IP` together with the UTC day and a secret salt, keeps only
 * that hash for the current day, and deletes it when the day rolls over.
 *
 * Routes:
 *   GET /hit  count this visitor (once per UTC day) and return the total
 *   GET /     return the total without counting (health check / peek)
 *
 * Responses are JSON: { "visits": 123, "counted": true|false }.
 * CORS is limited to the origins listed in ALLOWED_ORIGINS (comma separated).
 */

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin');
    const allowed = allowedOrigin(origin, env);

    if (allowed === false) {
      return json({ error: 'origin_not_allowed' }, 403, null);
    }

    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          ...corsHeaders(origin),
          'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Max-Age': '86400',
        },
      });
    }

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return json({ error: 'method_not_allowed' }, 405, origin);
    }

    const hit = url.pathname === '/hit';
    if (!hit && url.pathname !== '/' && url.pathname !== '/peek') {
      return json({ error: 'not_found' }, 404, origin);
    }

    if (!env.VISITOR_SALT) {
      return json({ error: 'not_configured' }, 503, origin);
    }

    const day = new Date().toISOString().slice(0, 10);
    const ip = request.headers.get('CF-Connecting-IP') || '';
    const visitor = await sha256(`${ip}|${day}|${env.VISITOR_SALT || ''}`);

    const id = env.COUNTER.idFromName('global');
    const stub = env.COUNTER.get(id);
    const internal = await stub.fetch(`https://counter.internal/${hit ? 'hit' : 'peek'}`, {
      headers: { 'x-visitor': visitor, 'x-day': day },
    });

    const body = await internal.text();
    const headers = {
      ...corsHeaders(origin),
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    };

    return new Response(request.method === 'HEAD' ? null : body, {
      status: internal.status,
      headers,
    });
  },
};

/**
 * Returns the request origin when it is allowed, `null` when the request has no
 * Origin header (non-browser clients), and `false` when it is not allowed.
 */
function allowedOrigin(origin, env) {
  if (!origin) return null;
  const list = String(env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);
  return list.includes(origin) ? origin : false;
}

function corsHeaders(origin) {
  if (!origin) return {};
  return {
    'Access-Control-Allow-Origin': origin,
    Vary: 'Origin',
  };
}

function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders(origin),
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

async function sha256(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export class VisitCounter {
  constructor(state, env) {
    this.state = state;
    this.sql = state.storage.sql;
    this.state.blockConcurrencyWhile(async () => {
      this.sql.exec('CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v INTEGER NOT NULL)');
      this.sql.exec('CREATE TABLE IF NOT EXISTS seen (day TEXT NOT NULL, id TEXT NOT NULL, PRIMARY KEY (day, id))');
      this.sql.exec("INSERT OR IGNORE INTO meta (k, v) VALUES ('visits', 0)");
    });
  }

  async fetch(request) {
    const url = new URL(request.url);
    const day = request.headers.get('x-day') || new Date().toISOString().slice(0, 10);
    const visitor = request.headers.get('x-visitor') || '';
    let counted = false;

    if (url.pathname === '/hit' && visitor) {
      // Drop yesterday's hashes; the table only ever holds today's visitors.
      this.sql.exec('DELETE FROM seen WHERE day < ?', day);

      const seen = this.sql.exec('SELECT 1 FROM seen WHERE day = ? AND id = ?', day, visitor).toArray();
      if (seen.length === 0) {
        this.sql.exec('INSERT INTO seen (day, id) VALUES (?, ?)', day, visitor);
        this.sql.exec("UPDATE meta SET v = v + 1 WHERE k = 'visits'");
        counted = true;
      }
    }

    const row = this.sql.exec("SELECT v FROM meta WHERE k = 'visits'").one();
    return Response.json({ visits: Number(row.v) || 0, counted });
  }
}
