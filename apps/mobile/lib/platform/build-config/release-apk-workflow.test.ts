import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const workflow = readFileSync(
  path.resolve(import.meta.dirname, "../../../../../.github/workflows/release-android-apk.yml"),
  "utf8",
);
const easConfig = JSON.parse(
  readFileSync(path.resolve(import.meta.dirname, "../../../eas.json"), "utf8"),
) as { build: Record<string, { extends?: string; android?: { buildType?: string } }> };

describe("Android APK release workflow", () => {
  it("only runs on demand or from release-mobile, from main with release credentials", () => {
    expect(workflow).toMatch(/^on:\n {2}workflow_dispatch:\n[\s\S]*?\n {2}workflow_call:\n\n/m);
    expect(workflow).toContain("permissions:\n  contents: read");
    expect(workflow).toContain("if: github.ref == 'refs/heads/main'");
    expect(workflow).toContain("persist-credentials: false");
    expect(workflow).not.toContain("cache: pnpm");
    expect(workflow).toMatch(/\$\{\{ secrets\.AJ_EXPO_TOKEN \}\}/);
    expect(workflow).toContain("AJ_EXPO_PROJECT_ID");
    expect(workflow).toContain("check-aj-expo-release.mjs");
    expect(workflow).not.toContain("inbox-zero/rakazo");
    expect(workflow).toContain("inputs.publish_apk && vars.AJ_MOBILE_APK_PUBLISH_ENABLED");
    expect(workflow).toContain("Al-jwharah-android.apk");
  });

  it("pins every third-party action to an immutable commit", () => {
    const actionReferences = [...workflow.matchAll(/uses:\s+([^\s#]+)/g)].map((match) => match[1]);
    expect(actionReferences.length).toBeGreaterThan(0);
    for (const reference of actionReferences) {
      expect(reference, reference).toMatch(/@[0-9a-f]{40}$/);
    }
  });

  it("builds a production-channel APK and never takes the desktop updater's latest release", () => {
    expect(easConfig.build["android-apk"]).toEqual({
      extends: "production",
      android: { buildType: "apk" },
      environment: "production",
    });
    expect(workflow).toContain("--profile android-apk");
    expect(workflow).toContain("--latest=false");
    expect(workflow).not.toContain("gh release delete");
    expect(
      readFileSync(path.resolve(import.meta.dirname, "../../../app.config.ts"), "utf8"),
    ).toContain('"android-apk"');
  });
});

describe("Aj mobile publishing policies", () => {
  const workflows = path.resolve(import.meta.dirname, "../../../../../.github/workflows");
  const source = (name: string) => readFileSync(path.join(workflows, `${name}.yml`), "utf8");

  it("keeps app-store publishing behind a false-by-default dispatch input and repository opt-in", () => {
    for (const name of ["release-mobile", "release-google-play"]) {
      const body = source(name);
      expect(body).toContain("default: false");
      expect(body).toMatch(
        /if: .*inputs\.submit_to_stores? && vars\.AJ_MOBILE_STORE_PUBLISH_ENABLED == 'true'/,
      );
      expect(body).toContain("check-aj-expo-release.mjs");
      expect(body).toContain("ai.aljwharah.app");
      expect(body).not.toContain("secrets.EXPO_TOKEN");
    }
  });

  it("skips unattended OTA by default and verifies the configured project first", () => {
    const ota =
      source("ci").split("  publish-mobile-update:")[1]?.split("  deploy-production:")[0] ?? "";
    expect(ota).toContain("vars.AJ_MOBILE_OTA_PUBLISH_ENABLED == 'true'");
    expect(ota).toContain('project="$RAKAZO_EXPO_PROJECT_ID"');
    expect(ota).toMatch(/\$\{\{ secrets\.AJ_EXPO_TOKEN \}\}/);
    expect(ota.indexOf("check-aj-expo-release.mjs")).toBeLessThan(
      ota.indexOf("https://api.expo.dev/graphql"),
    );
  });
});
