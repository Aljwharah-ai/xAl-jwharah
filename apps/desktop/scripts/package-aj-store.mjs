import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(import.meta.dirname, "..");
const require = createRequire(import.meta.url);

const QA_IDENTITY = {
  identityName: "Aljwharah.Qa",
  publisher: "CN=Al jwharah AppX QA",
  publisherDisplayName: "Al jwharah QA",
};

export function storeIdentity(mode, env) {
  if (mode === "dry-run") return { ...QA_IDENTITY };
  if (mode !== "store-candidate") throw new Error("Choose dry-run or store-candidate explicitly.");

  const identityName = env.AJ_STORE_IDENTITY ?? "";
  const publisher = env.AJ_STORE_PUBLISHER ?? "";
  const publisherDisplayName = env.AJ_STORE_PUBLISHER_DISPLAY_NAME ?? "";
  if (
    !/^[A-Za-z0-9](?:[A-Za-z0-9.-]{1,48})[A-Za-z0-9]$/.test(identityName) ||
    identityName.toLowerCase() === QA_IDENTITY.identityName.toLowerCase()
  ) {
    throw new Error("Set AJ_STORE_IDENTITY to the reserved package identity from Partner Center.");
  }
  if (!/^CN=\S[^\r\n]*$/.test(publisher) || publisher === QA_IDENTITY.publisher) {
    throw new Error("Set AJ_STORE_PUBLISHER to the complete Partner Center publisher identity.");
  }
  if (
    !publisherDisplayName.trim() ||
    /[\r\n]/.test(publisherDisplayName) ||
    publisherDisplayName === QA_IDENTITY.publisherDisplayName
  ) {
    throw new Error("Set AJ_STORE_PUBLISHER_DISPLAY_NAME to the verified Store publisher name.");
  }
  return { identityName, publisher, publisherDisplayName };
}

export function storePackageConfig(base, mode, env) {
  const identity = storeIdentity(mode, env);
  return {
    ...base,
    appId: "ai.aljwharah.desktop",
    directories: { ...base.directories, output: "out-store" },
    publish: null,
    forceCodeSigning: false,
    win: {
      icon: base.win.icon,
      target: [{ target: "appx", arch: ["x64"] }],
      // AppX is intentionally unsigned; Microsoft signs Store submissions.
      // Keep normal PE icon/metadata edits and do not relax updater verification.
      signExecutable: false,
      verifyUpdateCodeSignature: true,
    },
    appx: {
      ...identity,
      applicationId: "Aj.Desktop",
      displayName: mode === "dry-run" ? "Al jwharah QA" : "Al jwharah",
      artifactName:
        mode === "dry-run" ? "Al-jwharah-STORE-QA-x64.appx" : "Al-jwharah-Store-x64.appx",
      backgroundColor: "#161728",
      capabilities: ["internetClient", "microphone"],
      minVersion: "10.0.19041.0",
      electronUpdaterAware: false,
      addAutoLaunchExtension: false,
      setBuildNumber: false,
    },
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const [mode] = process.argv.slice(2);
  const manifest = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8"));
  const config = storePackageConfig(manifest.build, mode, process.env);
  if (process.platform !== "win32" || process.arch !== "x64") {
    throw new Error("Build the AppX on a Windows x64 runner.");
  }

  delete process.env.CSC_LINK;
  delete process.env.WIN_CSC_LINK;
  process.env.CSC_IDENTITY_AUTO_DISCOVERY = "false";
  const { Arch, Platform, build } = require("electron-builder");
  await build({
    projectDir: root,
    config,
    targets: Platform.WINDOWS.createTarget("appx", Arch.x64),
    publish: "never",
  });
}
