import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { windowsInstallerConfig } from "./package-aj-windows.mjs";

const { build } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const credentials = {
  SIGNING_ENDPOINT: "https://signing.example",
  SIGNING_ACCOUNT: "account",
  SIGNING_PROFILE: "profile",
  SIGNING_PUBLISHER: "Al jwharah publisher",
};

test("unsigned QA is unmistakable and has no publish destination", () => {
  const config = windowsInstallerConfig(build, "unsigned-qa", credentials);
  assert.equal(config.appId, "ai.aljwharah.desktop");
  assert.equal(config.forceCodeSigning, false);
  assert.equal(config.publish, null);
  assert.equal(config.win.azureSignOptions, undefined);
  assert.equal(config.win.verifyUpdateCodeSignature, true);
  assert.match(config.nsis.artifactName, /UNSIGNED-QA-x64\.exe$/);
  assert.deepEqual(config.win.target, [{ target: "nsis", arch: ["x64"] }]);
});

test("signed build is bound to the operator's signing profile and cannot fall back", () => {
  assert.throws(() => windowsInstallerConfig(build, undefined, credentials), /explicitly/);
  for (const key of Object.keys(credentials)) {
    assert.throws(() => windowsInstallerConfig(build, "signed", { ...credentials, [key]: "" }), {
      message: `Missing Windows signing setting: ${key}.`,
    });
  }
  assert.throws(
    () =>
      windowsInstallerConfig(build, "signed", {
        ...credentials,
        SIGNING_ENDPOINT: "http://signing.example",
      }),
    /HTTPS/,
  );
  const config = windowsInstallerConfig(build, "signed", credentials);
  assert.equal(config.forceCodeSigning, true);
  assert.equal(config.publish, null);
  assert.equal(config.win.azureSignOptions.publisherName, credentials.SIGNING_PUBLISHER);
  assert.equal(config.nsis.artifactName, "Al-jwharah-Setup-x64.exe");
});

test("a local Windows-store signer uses only the selected certificate and SHA-256", () => {
  assert.throws(() => windowsInstallerConfig(build, "signed-certstore", credentials), /thumbprint/);
  const env = { ...credentials, SIGNING_CERT_THUMBPRINT: "2f".repeat(20) };
  const config = windowsInstallerConfig(build, "signed-certstore", env);
  assert.equal(config.forceCodeSigning, true);
  assert.equal(config.publish, null);
  assert.equal(config.win.azureSignOptions, undefined);
  assert.deepEqual(config.win.signtoolOptions, {
    certificateSha1: env.SIGNING_CERT_THUMBPRINT,
    publisherName: env.SIGNING_PUBLISHER,
    signingHashAlgorithms: ["sha256"],
  });
});
