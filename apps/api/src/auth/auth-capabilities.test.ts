import { Hono } from "hono";
import { describe, expect, it } from "vitest";
import { mountAuthCapabilities } from "./auth-capabilities.js";

function appFor(registrationOpen: (headers: Headers) => boolean, desktopStackToken?: string) {
  const app = new Hono();
  mountAuthCapabilities(app, {
    env: {
      desktopStackToken,
      passkeyAndroidCertFingerprints: [],
      passkeyAppleAppIds: [],
      webOrigin: "https://app.example.test",
    },
    auth: {
      emailCodeSignIn: false,
      passkeyRpId: null,
      registrationOpen,
      ssoAvailability: () => undefined,
    },
    email: undefined,
    billing: undefined,
  });
  return app;
}

describe("auth capabilities registration", () => {
  it("reports closed registration on a private hosted deployment", async () => {
    const result = await appFor(() => false).request("/api/auth/capabilities");
    expect(result.status).toBe(200);
    expect(result.headers.get("content-type")).toContain("application/json");
    await expect(result.json()).resolves.toMatchObject({
      registrationOpen: false,
      passwordAuth: true,
    });
  });

  it("preserves the existing response for an open hosted deployment", async () => {
    const result = await appFor(() => true).request("/api/auth/capabilities");
    expect(await result.json()).not.toHaveProperty("registrationOpen");
  });

  it("keeps desktop signup admission specific to the requesting browser", async () => {
    const app = appFor((headers) => headers.get("cookie") === "test-desktop=trusted", "test-token");
    const path = "/api/auth/capabilities";
    await expect((await app.request(path)).json()).resolves.toMatchObject({
      registrationOpen: false,
    });
    await expect(
      (await app.request(path, { headers: { cookie: "test-desktop=trusted" } })).json(),
    ).resolves.toMatchObject({ registrationOpen: true });
  });
});
