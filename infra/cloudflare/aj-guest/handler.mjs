export const MODEL = "@cf/google/gemma-4-26b-a4b-it";
const MAX_BYTES = 8192;
const MAX_MESSAGE = 2000;
const SYSTEM =
  "You are Al jwharah guest chat. Answer in the visitor's language. Help with ordinary coding, debugging and explanations. For code, show a compact example and how to check it. Never claim to have run tools or accessed accounts, devices or files. Refuse malicious requests and offer defensive alternatives. Do not ask for credentials, private keys or confidential data.";

function send(status, data, origin, extra = {}) {
  const headers = {
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    Vary: "Origin",
    ...extra,
    ...(origin ? { "Access-Control-Allow-Origin": origin } : {}),
  };
  return data === null
    ? new Response(null, { status, headers })
    : Response.json(data, { status, headers });
}

async function readMessage(request) {
  const reader = request.body?.getReader();
  if (!reader) return;
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let body = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BYTES) {
        await reader.cancel();
        return;
      }
      body += decoder.decode(value, { stream: true });
    }
    const data = JSON.parse(body + decoder.decode());
    if (data && Object.keys(data).length === 1 && typeof data.message === "string") {
      const message = data.message.trim();
      if (message && message.length <= MAX_MESSAGE) return message;
    }
  } catch {
    return;
  }
}

async function keyedVisitor(day, ip, pepper) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(pepper),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const digest = new Uint8Array(
    await crypto.subtle.sign("HMAC", key, encoder.encode(`${day}:${ip}`)),
  );
  return Array.from(digest, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function handleGuest(request, env, now = new Date()) {
  if (new URL(request.url).pathname !== "/api/aj/guest") return send(404, { error: "غير موجود." });
  const origin = request.headers.get("Origin");
  const allowed =
    typeof env.AJ_GUEST_ORIGINS === "string" && env.AJ_GUEST_ORIGINS.split(",").includes(origin);
  if (origin && !allowed) return send(403, { error: "المصدر غير مسموح." });
  const cors = allowed ? origin : undefined;
  if (request.method === "OPTIONS" && cors) {
    return send(204, null, cors, {
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "600",
    });
  }
  const enabled =
    env.AJ_GUEST_ENABLED === "true" && Boolean(env.AI && env.QUOTA && env.QUOTA_PEPPER);
  if (request.method === "GET") return send(200, { enabled }, cors);
  if (request.method !== "POST") return send(405, { error: "الطريقة غير مدعومة." }, cors);
  if (!cors) {
    return send(403, { error: "المصدر غير مسموح." });
  }
  if (!enabled) return send(503, { error: "شات الزائر غير متاح الآن." }, cors);
  if (!/^application\/json(?:\s*;|\s*$)/i.test(request.headers.get("Content-Type") ?? "")) {
    return send(415, { error: "صيغة الطلب غير مدعومة." }, cors);
  }
  const ip = request.headers.get("CF-Connecting-IP");
  if (!ip || ip.length > 64) return send(403, { error: "تعذر التحقق من الاتصال." }, cors);
  const message = await readMessage(request);
  if (!message) return send(400, { error: "اكتب رسالة واحدة لا تتجاوز ٢٠٠٠ حرف." }, cors);
  try {
    const day = now.toISOString().slice(0, 10);
    const visitor = await keyedVisitor(day, ip, env.QUOTA_PEPPER);
    const admitted = await env.QUOTA.getByName("aj-guest-daily").reserve(day, visitor);
    if (!admitted) {
      return send(429, { error: "وصل شات الزائر للحد اليومي. جرّب لاحقًا." }, cors);
    }
    const completion = await env.AI.run(MODEL, {
      messages: [
        { role: "system", content: SYSTEM },
        { role: "user", content: message },
      ],
      max_completion_tokens: 480,
      chat_template_kwargs: { enable_thinking: false },
      store: false,
    });
    const answer = completion?.choices?.[0]?.message?.content ?? completion?.response;
    if (typeof answer !== "string" || !answer.trim()) {
      return send(502, { error: "ما وصل رد كامل. جرّب مرة ثانية." }, cors);
    }
    return send(200, { answer: answer.trim().slice(0, 7000) }, cors);
  } catch {
    return send(503, { error: "شات الزائر غير متاح الآن. جرّب لاحقًا." }, cors);
  }
}
