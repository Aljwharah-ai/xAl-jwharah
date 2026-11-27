import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { railwaySignupPolicy } from "../../infra/railway/signup-policy.mjs";

const requested = {
  AJ_ALLOWLIST_SIGNUP: "true",
  SIGNUP_ALLOWLIST: "ada@example.test, alan@example.test",
  EMAIL_PROVIDER: "smtp",
  SMTP_URL: "smtps://user:placeholder@example.test:465",
  EMAIL_FROM: "Al jwharah <no-reply@example.test>",
};

test("the Railway source template is private unless the special flag opts in", () => {
  assert.equal(railwaySignupPolicy({ SIGNUPS_ENABLED: "true" }), "false");
  assert.equal(railwaySignupPolicy({ ...requested, AJ_ALLOWLIST_SIGNUP: "false" }), "false");
  assert.throws(
    () => railwaySignupPolicy({ ...requested, AJ_ALLOWLIST_SIGNUP: "yes" }),
    /true or false/,
  );
});

test("requires exact individual addresses and fails closed on missing or bypassed settings", () => {
  for (const SIGNUP_ALLOWLIST of [
    undefined,
    "",
    "@example.test",
    "*@example.test",
    "*",
    "ada@example.test,",
  ]) {
    assert.throws(() => railwaySignupPolicy({ ...requested, SIGNUP_ALLOWLIST }), /exact email/);
  }
  for (const bypass of ["OIDC_ALLOW_SIGNUP_BYPASS", "MESSAGING_OPEN_SIGNUP"]) {
    assert.throws(() => railwaySignupPolicy({ ...requested, [bypass]: "true" }), /signup bypass/);
  }
});

test("requires real account verification email, not an emulator or an unrelated bot inbox", () => {
  for (const env of [
    { ...requested, EMAIL_PROVIDER: "none", EMAIL_EMULATOR: "true" },
    { ...requested, EMAIL_FROM: undefined },
    { ...requested, SMTP_URL: undefined, BOT_EMAIL_SMTP_URL: requested.SMTP_URL },
    { ...requested, EMAIL_PROVIDER: "resend", EMAIL_API_KEY: " " },
  ]) {
    assert.throws(() => railwaySignupPolicy(env), /verification email/);
  }
  assert.equal(railwaySignupPolicy(requested), "true");
  assert.equal(railwaySignupPolicy({ ...requested, EMAIL_PROVIDER: undefined }), "true");
  assert.equal(
    railwaySignupPolicy({ ...requested, EMAIL_PROVIDER: "resend", EMAIL_API_KEY: "test" }),
    "true",
  );
});

test("an invalid opt-in exits nonzero without printing an enabled policy", () => {
  const script = fileURLToPath(new URL("../../infra/railway/signup-policy.mjs", import.meta.url));
  const result = spawnSync(process.execPath, [script], {
    env: { AJ_ALLOWLIST_SIGNUP: "true", SIGNUP_ALLOWLIST: "@private.example" },
    encoding: "utf8",
  });
  assert.equal(result.status, 1);
  assert.equal(result.stdout, "");
  assert.match(result.stderr, /exact email/);
  assert.doesNotMatch(result.stderr, /private\.example/);
});
