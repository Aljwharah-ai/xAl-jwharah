import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";

const cwd = new URL("../../", import.meta.url);

function check(commands, env = {}) {
  return spawnSync("bash", ["-ec", `source infra/railway/sandbox-auth.sh; ${commands}`], {
    cwd,
    env: { PATH: process.env.PATH, RAILWAY_ENVIRONMENT_ID: "app", ...env },
  });
}

test("Railway uses a scoped token without creating environments or retaining the token alias", () => {
  const result = check(
    'node(){ return 99; }; configure_railway_sandbox_auth; [[ "$RAILWAY_ENVIRONMENT_ID" = sandbox && "$RAILWAY_API_TOKEN" = test-token && "$RAILWAY_SANDBOX_AUTH_TYPE" = project-token && ! -v RAKAZO_RAILWAY_SANDBOX_TOKEN ]]',
    {
      RAKAZO_RAILWAY_SANDBOX_ENVIRONMENT_ID: "sandbox",
      RAKAZO_RAILWAY_SANDBOX_TOKEN: "test-token",
    },
  );
  assert.equal(result.status, 0, result.stderr.toString());
});

test("Railway rejects an incomplete or same-environment scoped configuration", () => {
  for (const env of [
    { RAKAZO_RAILWAY_SANDBOX_TOKEN: "test-token" },
    { RAKAZO_RAILWAY_SANDBOX_ENVIRONMENT_ID: "sandbox" },
    { RAKAZO_RAILWAY_SANDBOX_ENVIRONMENT_ID: "app", RAKAZO_RAILWAY_SANDBOX_TOKEN: "test-token" },
  ]) {
    const result = check("configure_railway_sandbox_auth", env);
    assert.equal(result.status, 1);
    assert.match(result.stderr.toString(), /separate sandbox environment/);
    assert.doesNotMatch(result.stderr.toString(), /test-token/);
  }
});

test("Railway preserves the legacy bearer startup path", () => {
  const result = check(
    'node(){ [[ "$1" = infra/railway/sandbox-environment.mjs ]] && printf legacy; }; configure_railway_sandbox_auth; [[ "$RAILWAY_ENVIRONMENT_ID" = legacy && "$RAILWAY_SANDBOX_AUTH_TYPE" = bearer ]]',
  );
  assert.equal(result.status, 0, result.stderr.toString());
});
