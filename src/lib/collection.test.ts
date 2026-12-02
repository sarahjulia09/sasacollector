import { describe, expect, it, vi } from "vitest";
import { enhypenCategory, ENHYPEN_RELEASE_DATES } from "./enhypen-presets";

vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));

import {
  DEFAULT_GROUPS,
  presetErasFor,
  presetVersionsFor,
  presetPopupsFor,
  presetFanmeetingsFor,
  presetToursFor,
  presetSeasonsGreetingsFor,
  presetMembershipKitsFor,
} from "./collection";

describe("ENHYPEN collection presets", () => {
  it("offers ENHYPEN alongside the existing groups", () => {
    expect(DEFAULT_GROUPS).toContainEqual({ name: "ENHYPEN", slug: "enhypen" });
    expect(DEFAULT_GROUPS).toContainEqual({ name: "Stray Kids", slug: "stray-kids" });
    expect(DEFAULT_GROUPS).toContainEqual({ name: "P1Harmony", slug: "p1harmony" });
  });

  it("includes Korean and Japanese physical releases with selectable versions", () => {
    const eras = presetErasFor("ENHYPEN");
    expect(eras).toEqual(expect.arrayContaining([
      "BORDER : DAY ONE", "MEMORABILIA", "ROMANCE : UNTOLD -daydream-",
      "BORDER : HAKANAI", "DIMENSION : SENKOU", "SADAME", "YOU", "YOI",
      "DESIRE : UNLEASH", "THE SIN : VANISH", "THE SIN : BLISS", "THE SIN : PARALLEL WORLD",
    ]));
    for (const era of eras) expect(presetVersionsFor("ENHYPEN", era)?.length).toBeGreaterThan(0);
    expect(new Set(eras).size).toBe(eras.length);
  });

  it("looks up versions without requiring exact capitalization", () => {
    expect(presetVersionsFor(" enhypen ", " romance : untold -daydream- ")).toEqual([
      "BLUE NOON Ver.", "WHITE MIDNIGHT Ver.", "JAPAN Edition",
    ]);
    expect(presetVersionsFor("ENHYPEN", "MANIFESTO : DAY 1")).toEqual([
      "D Ver.", "J Ver.", "M Ver.", "D : ENGENE Ver.", "J : ENGENE Ver.", "M : ENGENE Ver.",
    ]);
  });

  it("provides events, tours, seasons greetings and membership kits", () => {
    expect(presetPopupsFor("ENHYPEN")).toContain("DARK MOON Pop-up");
    expect(presetFanmeetingsFor("ENHYPEN")).toEqual(["EN-CONNECT : COMPANION", "EN-CONNECT"]);
    expect(presetToursFor("ENHYPEN")).toEqual(expect.arrayContaining(["WALK THE LINE", "FATE PLUS", "FATE", "MANIFESTO"]));
    expect(presetSeasonsGreetingsFor("ENHYPEN")).toContain("2021 Season's Greetings");
    expect(presetSeasonsGreetingsFor("ENHYPEN")).toContain("2027 Season's Greetings");
    expect(presetMembershipKitsFor("ENHYPEN")).toContain("ENGENE Membership Kit");
    expect(presetErasFor("Grupo personalizado")).toEqual([]);
  });

  it("keeps ENHYPEN albums in discography and events in their own section", () => {
    expect(enhypenCategory("ROMANCE : UNTOLD -daydream-")).toBe("discografia");
    expect(enhypenCategory("THE SIN : PARALLEL WORLD")).toBe("discografia");
    expect(enhypenCategory("EN-CONNECT : COMPANION")).toBe("eventos");
    expect(enhypenCategory("FATE PLUS")).toBe("eventos");
    expect(enhypenCategory("ENGENE Membership Kit")).toBe("kits_sg");
    expect(enhypenCategory("Outro evento personalizado")).toBe(null);
  });

  it("preserves chronological album ordering in the binder", () => {
    const dates = presetErasFor("ENHYPEN").map((era) => ENHYPEN_RELEASE_DATES[era]);
    for (const date of dates) expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(dates).toEqual([...dates].sort().reverse());
    expect(ENHYPEN_RELEASE_DATES["BORDER : DAY ONE"]).toBe("2020-11-30");
  });
});