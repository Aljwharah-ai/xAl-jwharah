import assert from "node:assert/strict";
import { test } from "node:test";
import { handleGuest, MODEL } from "./handler.mjs";

const site = "https://preview.example.test";
const day = new Date("2026-11-27T23:00:00Z");
function fixture({ reserve = true, enabled = "true" } = {}) {
  const calls = [];
  return {
    calls,
    env: {
      AJ_GUEST_ENABLED: enabled,
      AJ_GUEST_ORIGINS: site,
      QUOTA_PEPPER: "test-only-salt",
      QUOTA: {
        getByName: () => ({
          reserve: (...args) => {
            calls.push(["reserve", ...args]);
            return reserve;
          },
        }),
      },
      AI: {
        run: (model, input) => {
          calls.push(["run", model, input]);
          return { choices: [{ message: { content: "42" } }] };
        },
      },
    },
  };
}

const request = (method, input, origin = site) =>
  new Request("https://worker.example.test/api/aj/guest", {
    method,
    headers: {
      ...(origin ? { Origin: origin } : {}),
      "Content-Type": "application/json",
      "CF-Connecting-IP": "192.0.2.12",
    },
    ...(input === undefined ? {} : { body: JSON.stringify(input) }),
  });

test("guest health and same-origin preflight do not run the model", async () => {
  const { env, calls } = fixture();
  const health = await handleGuest(request("GET"), env, day);
  assert.deepEqual(await health.json(), { enabled: true });
  assert.equal(health.headers.get("Access-Control-Allow-Origin"), site);
  assert.equal(health.headers.get("Access-Control-Allow-Credentials"), null);
  const preflight = await handleGuest(request("OPTIONS"), env, day);
  assert.equal(preflight.status, 204);
  assert.equal(calls.length, 0);
});

test("healthy guest reserves quota before a bounded text-only model request", async () => {
  const { env, calls } = fixture();
  const response = await handleGuest(request("POST", { message: "كم ٦ ضرب ٧؟" }), env, day);
  assert.deepEqual(await response.json(), { answer: "42" });
  assert.equal(calls[0][0], "reserve");
  assert.equal(calls[0][1], "2026-11-27");
  assert.match(calls[0][2], /^[0-9a-f]{64}$/);
  assert.equal(calls[1][1], MODEL);
  const input = calls[1][2];
  assert.equal(input.store, false);
  assert.equal(input.max_completion_tokens, 480);
  assert.equal(input.tools, undefined);
  assert.equal(input.messages.length, 2);
});

test("rejects disabled, offsite, quota, extra fields and oversized requests", async () => {
  const { env, calls } = fixture({ reserve: false });
  const cases = [
    [request("POST", { message: "x" }, "https://other.test"), env, 403],
    [request("POST", { message: "x" }, null), env, 403],
    [request("POST", { message: "x" }), { ...env, AJ_GUEST_ENABLED: "false" }, 503],
    [request("POST", { message: "y", tools: ["browser"] }), env, 400],
    [request("POST", { message: "x".repeat(2001) }), env, 400],
    [request("POST", { message: " ".repeat(9000) + "x" }), env, 400],
    [request("POST", { message: "x" }), env, 429],
  ];
  for (const [req, target, status] of cases) {
    const result = await handleGuest(req, target, day);
    assert.equal(result.status, status);
  }
  assert.equal(
    calls.some(([kind]) => kind === "run"),
    false,
  );
});
