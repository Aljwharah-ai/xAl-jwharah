import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(import.meta.dirname, "..");
const require = createRequire(import.meta.url);

export function windowsInstallerConfig(base, mode, env) {
  if (mode !== "signed" && mode !== "signed-certstore" && mode !== "unsigned-qa") {
    throw new Error("Choose the signed, signed-certstore or unsigned-qa Windows build explicitly.");
  }
  const signed = mode !== "unsigned-qa";
  if (mode === "signed-certstore") {
    // A certificate selector (not a signing hash or secret); signatures still use SHA-256.
    if (!/^[A-Fa-f0-9]{40}$/.test(env.SIGNING_CERT_THUMBPRINT ?? "")) {
      throw new Error("Use the Windows code-signing certificate's 40-digit hex thumbprint.");
    }
    if (!env.SIGNING_PUBLISHER?.trim()) {
      throw new Error("Missing Windows signing setting: SIGNING_PUBLISHER.");
    }
  }
  if (mode === "signed") {
    for (const name of [
      "SIGNING_ENDPOINT",
      "SIGNING_ACCOUNT",
      "SIGNING_PROFILE",
      "SIGNING_PUBLISHER",
    ]) {
      if (!env[name]?.trim()) throw new Error(`Missing Windows signing setting: ${name}.`);
    }
    const endpoint = new URL(env.SIGNING_ENDPOINT);
    if (
      endpoint.protocol !== "https:" ||
      endpoint.username ||
      endpoint.password ||
      endpoint.search ||
      endpoint.hash
    ) {
      throw new Error("The Windows signing endpoint must be an HTTPS service URL.");
    }
  }

  return {
    ...base,
    appId: "ai.aljwharah.desktop",
    // Manual distribution only. Never embed the upstream feed or expose CI artifacts as updates.
    publish: null,
    forceCodeSigning: signed,
    nsis: {
      ...base.nsis,
      artifactName: signed ? "Al-jwharah-Setup-x64.exe" : "Al-jwharah-UNSIGNED-QA-x64.exe",
    },
    win: {
      icon: base.win.icon,
      target: [{ target: "nsis", arch: ["x64"] }],
      // Even without an update feed, don't relax the packaged signature-verification default.
      verifyUpdateCodeSignature: true,
      ...(mode === "signed"
        ? {
            azureSignOptions: {
              endpoint: env.SIGNING_ENDPOINT,
              codeSigningAccountName: env.SIGNING_ACCOUNT,
              certificateProfileName: env.SIGNING_PROFILE,
              publisherName: env.SIGNING_PUBLISHER,
            },
          }
        : {}),
      ...(mode === "signed-certstore"
        ? {
            signtoolOptions: {
              certificateSha1: env.SIGNING_CERT_THUMBPRINT,
              publisherName: env.SIGNING_PUBLISHER,
              signingHashAlgorithms: ["sha256"],
            },
          }
        : {}),
    },
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const [mode] = process.argv.slice(2);
  const manifest = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8"));
  const config = windowsInstallerConfig(manifest.build, mode, process.env);
  if (process.platform !== "win32" || process.arch !== "x64") {
    throw new Error("Build and smoke-test the installer on a Windows x64 runner.");
  }
  if (mode !== "signed") {
    // Use only an explicitly selected Windows-store certificate, or none for unsigned QA.
    delete process.env.CSC_LINK;
    delete process.env.WIN_CSC_LINK;
    process.env.CSC_IDENTITY_AUTO_DISCOVERY = "false";
  }
  const { Arch, Platform, build } = require("electron-builder");
  await build({
    projectDir: root,
    config,
    targets: Platform.WINDOWS.createTarget("nsis", Arch.x64),
    publish: "never",
  });
}
