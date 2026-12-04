const gameOrigin = "https://hornyjason.github.io";
const maxBody = 150_000;
const textLimits = {
  text: 400, issue: 600, version: 24, city: 64, view: 32, surface: 32,
  eventId: 100, eventTitle: 200, action: 72,
};
const numberLimits = { age: [0, 115], year: [1900, 2300], seed: [0, 4294967295], logIndex: [0, 5000], option: [0, 30] };
const idPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
const encoder = new TextEncoder();
const loopback = /^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d{1,5})?$/;
const mirrorOrigins = new Set((Deno.env.get("GAME_FEEDBACK_ORIGINS") || "").split(",").map(value => value.trim()));
const cors = {
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "content-type",
  "Access-Control-Max-Age": "7200",
  "Vary": "Origin",
};

async function readBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error("empty");
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > maxBody) {
      await reader.cancel();
      throw new Error("size");
    }
    text += decoder.decode(value, { stream: true });
  }
  return JSON.parse(text + decoder.decode());
}

function normalize(entry: unknown): Record<string, unknown> | null {
  if (!entry || typeof entry !== "object" || Array.isArray(entry)) return null;
  const values = entry as Record<string, unknown>;
  if (typeof values.id !== "string" || !idPattern.test(values.id)) return null;
  const data: Record<string, unknown> = { id: values.id.toLowerCase() };
  for (const [key, limit] of Object.entries(textLimits)) {
    if (values[key] == null) continue;
    if (typeof values[key] !== "string" || (values[key] as string).length > limit) return null;
    data[key] = (values[key] as string).trim();
  }
  for (const [key, [min, max]] of Object.entries(numberLimits)) {
    const value = values[key];
    if (value == null) continue;
    if (typeof value !== "number" || !Number.isSafeInteger(value) || value < min || value > max) return null;
    data[key] = value;
  }
  if ((!data.text && !data.issue) || !data.version || !data.view) return null;
  return data;
}

async function sourceBucket(request: Request, secret: string) {
  const ip = request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "unknown";
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const hash = await crypto.subtle.sign("HMAC", key, encoder.encode("game-feedback:" + ip.slice(0, 80)));
  return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async request => {
  const origin = request.headers.get("origin");
  const allowed = origin && (origin === gameOrigin || loopback.test(origin) || origin.startsWith("https://") && mirrorOrigins.has(origin));
  const headers = allowed ? { ...cors, "Access-Control-Allow-Origin": origin } : cors;
  const json = (status: number, data: Record<string, unknown>) => new Response(JSON.stringify(data), {
    status,
    headers: { ...headers, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
  if (!allowed) return json(403, { error: "origin" });
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return json(405, { error: "method" });
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return json(415, { error: "format" });

  let input;
  try {
    input = await readBody(request);
  } catch {
    return json(400, { error: "body" });
  }
  if (!Array.isArray(input?.entries) || input.entries.length < 1 || input.entries.length > 40) return json(400, { error: "batch" });
  const rows = input.entries.map(normalize);
  if (rows.some(row => !row) || new Set(rows.map(row => row?.id)).size !== rows.length) return json(400, { error: "entry" });

  try {
    const secret = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const backend = Deno.env.get("SUPABASE_URL");
    if (!backend || !secret) return json(503, { error: "service" });
    const response = await fetch(backend + "/rest/v1/rpc/store_game_feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: secret, Authorization: "Bearer " + secret },
      body: JSON.stringify({ entries: rows, source: await sourceBucket(request, secret) }),
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      return error.code === "54000" ? json(429, { error: "limit" }) : json(503, { error: "service" });
    }
    return json(200, { count: await response.json() });
  } catch {
    return json(503, { error: "service" });
  }
});
