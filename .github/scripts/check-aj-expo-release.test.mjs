import assert from "node:assert/strict";
import { test } from "node:test";
import { releaseProject, verifyReleaseProject } from "./check-aj-expo-release.mjs";

const id = "12a34567-89ab-cdef-0123-456789abcdef";
const token = "fixture-token";
const env = { RAKAZO_EXPO_OWNER: "aj-team", RAKAZO_EXPO_PROJECT_ID: id, EXPO_TOKEN: token };
const app = { id, fullName: "@aj-team/al-jwharah" };
const response = (value, status = 200) => Response.json(value, { status });

test("fails closed before contact if owner, project UUID or Aj token is absent or invalid", async () => {
  for (const [key, pattern] of [
    ["RAKAZO_EXPO_OWNER", /AJ_EXPO_OWNER/],
    ["RAKAZO_EXPO_PROJECT_ID", /AJ_EXPO_PROJECT_ID/],
    ["EXPO_TOKEN", /AJ_EXPO_TOKEN/],
  ]) {
    assert.throws(() => releaseProject({ ...env, [key]: "" }), pattern);
    await assert.rejects(
      verifyReleaseProject({ ...env, [key]: "" }, () => assert.fail("unexpected network call")),
      pattern,
    );
  }
  assert.throws(() => releaseProject({ ...env, RAKAZO_EXPO_PROJECT_ID: "not-a-uuid" }), /UUID/);
  assert.throws(() => releaseProject({ ...env, RAKAZO_EXPO_OWNER: "other/account" }), /slug/);
});

test("verifies both owner/slug and project ID through Expo without forwarding the token", async () => {
  await verifyReleaseProject(env, async (url, request) => {
    assert.equal(url, "https://api.expo.dev/graphql");
    assert.equal(request.redirect, "error");
    assert.equal(request.headers.authorization, `Bearer ${token}`);
    assert.deepEqual(JSON.parse(request.body).variables, { appId: id });
    return response({ data: { app: { byId: app } } });
  });
  for (const byId of [
    { ...app, fullName: "@old-team/old-app" },
    { ...app, id: "different" },
    null,
  ]) {
    await assert.rejects(
      verifyReleaseProject(env, async () => response({ data: { app: { byId } } })),
      /must match/,
    );
  }
});

test("fails closed on GraphQL errors, rejected authorization and transport failures", async () => {
  for (const fetcher of [
    async () => response({ data: { app: { byId: app } }, errors: [{ message: token }] }),
    async () => response({}, 401),
    async () => {
      throw new Error(token);
    },
  ]) {
    await assert.rejects(
      verifyReleaseProject(env, fetcher),
      (error) => !error.message.includes(token),
    );
  }
});
