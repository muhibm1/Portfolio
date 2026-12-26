// Receives one anonymous event from the portfolio site and stores it. Deployed as the Supabase
// function "collect". It is open to the internet, so every field is checked against a strict
// pattern and anything unexpected is dropped. Always answers 204, so it reveals nothing.

const SITE = "https://muhibm1.github.io";
const CORS = { "Access-Control-Allow-Origin": SITE, "Vary": "Origin" };
const PATH = /^\/$|^\/[a-z0-9-]{1,60}(\/[a-z0-9-]{1,60})?$/;
const TARGET = /^[a-z0-9][a-z0-9 ._/-]{0,79}$/;
const HOST = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/;
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|monitor|curl|python|wget/i;

const done = () => new Response(null, { status: 204, headers: CORS });

const match = (value: unknown, pattern: RegExp, max: number) =>
  typeof value === "string" && value.length <= max && pattern.test(value) ? value : null;

const whole = (value: unknown, max: number) =>
  typeof value === "number" && Number.isFinite(value) ? Math.min(max, Math.max(0, Math.round(value))) : null;

Deno.serve(async (request: Request) => {
  if (request.method !== "POST" || request.headers.get("origin") !== SITE) return done();
  // Visitors who send a "do not sell or share" or "do not track" signal are not counted.
  if (request.headers.get("sec-gpc") === "1" || request.headers.get("dnt") === "1") return done();
  const agent = request.headers.get("user-agent") ?? "";
  if (!agent || BOT.test(agent)) return done();

  try {
    const text = await request.text();
    if (text.length > 1000) return done();
    const event = JSON.parse(text);
    const kind = match(event.kind, /^(view|click|leave)$/, 5);
    const path = match(event.path, PATH, 100);
    const device = match(event.device, /^(phone|tablet|computer)$/, 8);
    const target = match(event.target, TARGET, 80);
    if (!kind || !path || !device || (kind === "click" && !target)) return done();

    // cf-connecting-ip is set by the host's edge, unlike x-forwarded-for, which a sender can forge.
    const address = request.headers.get("cf-connecting-ip") ??
      request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "";

    const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const saved = await fetch(`${Deno.env.get("SUPABASE_URL")}/rest/v1/rpc/record_event`, {
      method: "POST",
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        p_address: address,
        p_agent: agent,
        p_kind: kind,
        p_path: path,
        p_target: target,
        p_seconds: whole(event.seconds, 3600),
        p_scroll: whole(event.scroll, 100),
        p_referrer: match(event.referrer, HOST, 100),
        p_device: device,
      }),
    });
    if (!saved.ok) console.error("record_event failed", saved.status);
  } catch {
    // Not a valid event. Drop it.
  }
  return done();
});
