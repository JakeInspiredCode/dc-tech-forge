import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { BRAND } from "@/lib/brand";

// Settings told every visitor the app "has no accounts — your progress lives
// only in this browser", including a pilot whose callsign panel, a few lines
// up, read "Saved to the cloud just now".

const state = vi.hoisted(() => ({
  pilot: null as { callsign: string; code: string; pilotId: string } | null,
  sample: false,
}));

vi.mock("@/lib/cloud/pilot", async (original) => ({
  ...(await original<typeof import("@/lib/cloud/pilot")>()),
  usePilot: () => state.pilot,
}));
// The server render of useSyncExternalStore reads its third argument, which is
// always "no sample": stand in for the browser's answer.
vi.mock("react", async (original) => {
  const react = await original<typeof import("react")>();
  return { ...react, useSyncExternalStore: () => state.sample };
});

import DataSettings from "./data-settings";

const PILOT = { callsign: "test_pilot", code: "0".repeat(32), pilotId: "p1" };

describe("Your data, in Settings", () => {
  beforeEach(() => {
    state.pilot = null;
    state.sample = false;
  });

  it("says this browser holds the only copy when nobody is signed in", () => {
    const html = renderToStaticMarkup(<DataSettings />);
    expect(html).toContain(`${BRAND.name} has no accounts`);
    expect(html).toContain("lives only in this browser");
  });

  it("says the progress is saved under the callsign when someone is", () => {
    state.pilot = PILOT;
    const html = renderToStaticMarkup(<DataSettings />);
    expect(html).not.toContain("no accounts");
    expect(html).not.toContain("only in this browser");
    expect(html).toContain("saved to the cloud under your callsign");
    expect(html).toContain("test_pilot");
  });

  it("doesn't claim sample progress is saved to a callsign", () => {
    state.pilot = PILOT;
    state.sample = true;
    const html = renderToStaticMarkup(<DataSettings />);
    expect(html).not.toContain("saved to the cloud");
    expect(html).not.toContain("no accounts");
    expect(html).toContain("never saved to your callsign");
  });
});
