import { describe, expect, it } from "vitest";
import { ALL_SECTORS } from "./sectors";

// The galaxy map draws each sector's title centred under its planet
// (components/galaxy-map/sector-node.tsx) inside a 1000 × 800 viewBox, and the
// SVG clips at that box whenever the panel is taller than 5:4 — a 1024 × 768
// window, for one. "Hardware Systems" sat at x: 8 and lost its first letters
// off the left edge there.

const VIEWBOX_WIDTH = 1000;
// Measured in a browser: an uppercase title at font-size 16 with 0.12em
// letter-spacing runs 10.7–12.2 units per character. The top of that range,
// rounded up, so a title of wide letters still fits.
const UNITS_PER_CHAR = 12.5;

describe("the galaxy map", () => {
  it("has room for every sector's title inside the map", () => {
    for (const sector of ALL_SECTORS) {
      const centre = sector.mapPosition.x * 10;
      const half = (sector.title.length * UNITS_PER_CHAR) / 2;
      expect(centre - half, `${sector.title} runs off the left edge`).toBeGreaterThanOrEqual(0);
      expect(centre + half, `${sector.title} runs off the right edge`).toBeLessThanOrEqual(VIEWBOX_WIDTH);
    }
  });
});
