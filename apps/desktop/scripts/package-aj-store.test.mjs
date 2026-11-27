import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { storeIdentity, storePackageConfig } from "./package-aj-store.mjs";

const { build } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const identity = {
  AJ_STORE_IDENTITY: "ExamplePublisher.AlJwharah",
  AJ_STORE_PUBLISHER: "CN=00000000-0000-0000-0000-000000000001",
  AJ_STORE_PUBLISHER_DISPLAY_NAME: "Example Publisher",
};

test("dry run cannot inherit a Store identity or release channel", () => {
  const config = storePackageConfig("dry-run", identity);
  assert.equal(config.appx.identityName, "Aljwharah.Qa");
  assert.equal(config.appx.artifactName, "Al-jwharah-STORE-QA-x64.appx");
  assert.deepEqual(config.win.target, [{ target: "appx", arch: ["x64"] }]);
  assert.equal(config.win.signExecutable, false);
  assert.equal(config.win.verifyUpdateCodeSignature, true);
  assert.equal(config.appx.electronUpdaterAware, false);
  assert.equal(config.publish, null);
});

test("a Store candidate requires real Partner Center values and keeps them exact", () => {
  assert.throws(() => storeIdentity("bad-mode", identity), /explicitly/);
  for (const key of Object.keys(identity)) {
    assert.throws(() => storeIdentity("store-candidate", { ...identity, [key]: "" }));
  }
  assert.throws(() =>
    storeIdentity("store-candidate", { ...identity, AJ_STORE_IDENTITY: "Aljwharah.Qa" }),
  );
  const config = storePackageConfig("store-candidate", identity);
  assert.equal(config.appx.identityName, identity.AJ_STORE_IDENTITY);
  assert.equal(config.appx.publisher, identity.AJ_STORE_PUBLISHER);
  assert.equal(config.appx.publisherDisplayName, identity.AJ_STORE_PUBLISHER_DISPLAY_NAME);
  assert.equal(config.appx.artifactName, "Al-jwharah-Store-x64.appx");
  assert.equal(config.appx.setBuildNumber, false);
  assert.equal(config.forceCodeSigning, false);
});

test("the Store overlay does not re-declare base arrays", () => {
  const config = storePackageConfig("dry-run", identity);
  assert.deepEqual(
    build.protocols.flatMap(({ schemes }) => schemes),
    ["rakazo"],
  );
  for (const field of ["protocols", "files", "extraResources"]) {
    assert.ok(Array.isArray(build[field]));
    assert.equal(Object.hasOwn(config, field), false);
  }
});
