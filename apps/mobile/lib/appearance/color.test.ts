import { readFileSync } from "node:fs";
import { darkTokens, lightTokens } from "@rakazo/ui-tokens";
import { describe, expect, it } from "vitest";
import { translucentColor } from "./color.js";

describe("translucentColor", () => {
  it("keeps the hue of six-digit backgrounds", () => {
    expect(translucentColor(darkTokens.background, 0)).toBe("rgba(23, 21, 22, 0)");
    expect(translucentColor(lightTokens.background, 0)).toBe("rgba(252, 252, 252, 0)");
  });

  it("reads rgba palette colors and replaces their alpha", () => {
    expect(translucentColor(darkTokens.overlay, 0)).toBe("rgba(0, 0, 0, 0)");
    expect(translucentColor(lightTokens.overlay, 0)).toBe("rgba(0, 0, 0, 0)");
    expect(translucentColor("rgb(1, 2, 3)", 0)).toBe("rgba(1, 2, 3, 0)");
  });

  it("expands short hex and ignores an existing hex alpha", () => {
    expect(translucentColor("#abc", 0)).toBe("rgba(170, 187, 204, 0)");
    expect(translucentColor("#0B0C0E80", 0)).toBe("rgba(11, 12, 14, 0)");
  });

  it("gives the palette label a new alpha in both themes", () => {
    expect(translucentColor(lightTokens.mutedForeground, 0.3)).toBe("rgba(60, 60, 67, 0.3)");
    expect(translucentColor(darkTokens.mutedForeground, 0.3)).toBe("rgba(247, 237, 224, 0.3)");
  });

  it("leaves a colour it can't read as it was", () => {
    expect(translucentColor("oklch(0.2 0.02 260)", 0.3)).toBe("oklch(0.2 0.02 260)");
  });
});

it("matches the native splash to the first page in both system schemes", () => {
  const config = JSON.parse(readFileSync(new URL("../../app.json", import.meta.url), "utf8")) as {
    expo: { plugins: (string | [string, unknown])[] };
  };
  const splash = config.expo.plugins.find(
    (plugin) => Array.isArray(plugin) && plugin[0] === "expo-splash-screen",
  );
  expect(splash).toEqual([
    "expo-splash-screen",
    expect.objectContaining({
      backgroundColor: lightTokens.background,
      dark: { backgroundColor: darkTokens.background },
    }),
  ]);
});
