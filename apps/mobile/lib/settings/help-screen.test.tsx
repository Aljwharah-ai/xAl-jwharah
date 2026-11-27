// @vitest-environment jsdom

import type { ReactNode } from "react";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import Help from "../../app/(settings)/help";
import { isSettingsLink } from "./settings-sheet";

const io = vi.hoisted(() => ({
  alert: vi.fn(),
  copy: vi.fn(async () => true),
  email: vi.fn(async (_url: string) => undefined),
  web: vi.fn(async (_url: string) => undefined),
}));

vi.mock("@lingui/react/macro", () => ({
  useLingui: () => ({ t: (parts: TemplateStringsArray) => parts.join("") }),
}));
vi.mock("expo-clipboard", () => ({ setStringAsync: io.copy }));
vi.mock("react-native", () => {
  const Box = ({ children }: { children?: ReactNode }) => <div>{children}</div>;
  return {
    Alert: { alert: io.alert },
    Linking: { openURL: io.email },
    ScrollView: Box,
    StyleSheet: { create: (value: unknown) => value },
    Text: Box,
    View: Box,
  };
});
vi.mock("react-native-safe-area-context", () => ({
  SafeAreaView: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
}));
vi.mock("../../components/native/native-symbol", () => ({ NativeSymbol: () => null }));
vi.mock("../../components/ui/app-mark", () => ({ AppMark: () => null }));
vi.mock("../../components/settings/settings-group", () => ({
  SettingsGroup: ({
    label,
    children,
    footer,
  }: {
    children?: ReactNode;
    label: string;
    footer?: string;
  }) => (
    <section>
      <h2>{label}</h2>
      {children}
      {footer ? <p>{footer}</p> : null}
    </section>
  ),
  SettingsRow: ({
    title,
    detail,
    onPress,
  }: {
    title: string;
    detail?: string;
    onPress: () => void;
  }) => (
    <button type="button" onClick={onPress} aria-label={title}>
      {detail}
    </button>
  ),
  useStackedSettings: () => false,
}));
vi.mock("../layout/side-insets", () => ({ useSideInsets: () => ({}) }));
vi.mock("../native/native", () => ({
  useThemedStyles: (create: () => unknown) => create(),
  useMobileTokens: () => ({}),
}));
vi.mock("../platform/open-url", () => ({ openExternalUrl: io.web }));
vi.mock("./settings-page-styles", () => ({ createSettingsPageStyles: () => ({}) }));

async function withHelp(run: (container: HTMLDivElement) => Promise<void>) {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  io.email.mockClear();
  io.web.mockClear();
  io.alert.mockClear();
  io.copy.mockClear();
  const container = document.createElement("div");
  const root = createRoot(container);
  try {
    await act(async () => root.render(<Help />));
    await run(container);
  } finally {
    await act(async () => root.unmount());
    vi.unstubAllGlobals();
  }
}

async function press(container: HTMLElement, label: string) {
  const row = Array.from(container.querySelectorAll("button")).find(
    (button) => button.getAttribute("aria-label") === label,
  );
  if (!row) throw new Error(`Missing row: ${label}`);
  await act(async () => row.click());
}

it("keeps the help page in the existing Settings sheet", () => {
  expect(isSettingsLink("/help")).toBe(true);
  expect(isSettingsLink("rakazo:///help")).toBe(true);
});

it("shows the six public email addresses and opens only the chosen destination on tap", async () => {
  await withHelp(async (container) => {
    expect(io.email).not.toHaveBeenCalled();
    expect(container.textContent).toContain("not an emergency service");
    const contacts = [
      ["Product support", "support"],
      ["General inquiries", "info"],
      ["Al jwharah inbox", "aljwharah"],
      ["Advertising", "ads"],
      ["Administration", "admin"],
      ["SOS", "sos"],
    ];
    for (const [label, local] of contacts) {
      const address = `${local}@aljwharah.ai`;
      expect(container.textContent).toContain(address);
      await press(container, label!);
      expect(io.email).toHaveBeenLastCalledWith(`mailto:${address}`);
    }
    expect(io.email).toHaveBeenCalledTimes(6);
  });
});

it("opens the public guides, WhatsApp and license links without sending anything", async () => {
  await withHelp(async (container) => {
    expect(io.web).not.toHaveBeenCalled();
    await press(container, "Quick start and tutorials");
    await press(container, "WhatsApp");
    await press(container, "Open-source license");
    await press(container, "Attribution");
    expect(io.web.mock.calls).toEqual([
      ["https://aljwharah.ai/#aj-guides"],
      ["https://wa.me/966580080809"],
      ["https://github.com/Aljwharah-ai/xAl-jwharah/blob/main/LICENSE"],
      ["https://github.com/Aljwharah-ai/xAl-jwharah/blob/main/NOTICE"],
    ]);
    expect(io.email).not.toHaveBeenCalled();
  });
});

it("offers to copy the exact address when the system cannot open a mail client", async () => {
  await withHelp(async (container) => {
    io.email.mockRejectedValueOnce(new Error("No mail app"));
    await press(container, "Product support");
    expect(io.alert).toHaveBeenCalledWith(
      "Could not open your mail app",
      "support@aljwharah.ai",
      expect.any(Array),
    );
    const actions = io.alert.mock.lastCall?.[2] as { onPress?: () => void }[];
    actions[1]?.onPress?.();
    expect(io.copy).toHaveBeenCalledWith("support@aljwharah.ai");
  });
});
