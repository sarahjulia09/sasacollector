/** Physical release families and collectible events; newest first.
 * Sources checked 2026-12-02:
 * https://enhypen-jp.weverse.io/discography
 * https://shop.enhypen-official.us/
 * https://enhypen-jp.weverse.io/news/nNUtpuzmC2YY%3D
 * https://weverse.io/enhypen/notice/41303
 * Store bonuses belong in POB/Lucky Draw, not separate album versions.
 */
export const ENHYPEN_VERSIONS: Record<string, string[]> = {
  "THE SIN : PARALLEL WORLD": ["DREAM Ver.", "DAY Ver.", "NIGHT Ver.", "ENGENE Ver."],
  "THE SIN : BLISS": ["TAKE 1 Ver.", "TAKE 2 Ver.", "TAKE 3 Ver.", "TAKE 4 Ver.", "ENGENE Ver.", "ID Card Keyring Ver."],
  "THE SIN : VANISH": ["FORBIDDEN Ver.", "STORM Ver.", "AFTERLIGHT Ver.", "FUGITIVES Ver."],
  "YOI": ["Limited Ver. A (EI Ver.)", "Limited Ver. B (EN Ver.)", "Regular Ver.", "Member Solo Jacket Ver.", "Special Box Ver."],
  "DESIRE : UNLEASH": ["MAKE Ver.", "YOU Ver.", "MINE Ver.", "ENGENE Ver.", "Vinyl", "Vinyl (D2C Exclusive)"],
  "ROMANCE : UNTOLD -daydream-": ["BLUE NOON Ver.", "WHITE MIDNIGHT Ver.", "JAPAN Edition"],
  "ROMANCE : UNTOLD": ["INCEPTIO Ver.", "ARCANUM Ver.", "CONCESSIO Ver.", "ENGENE Ver.", "Vinyl"],
  "MEMORABILIA": ["Moon Ver.", "Decelis Academy Kit"],
  "ORANGE BLOOD": ["KSANA Ver.", "KALPA Ver.", "ENGENE Ver."],
  "YOU": ["Limited Ver. A", "Limited Ver. B", "Regular Ver.", "Member Solo Jacket Ver."],
  "DARK BLOOD": ["FULL Ver.", "HALF Ver.", "NEW Ver.", "ENGENE Ver."],
  "SADAME": ["Limited Ver. A", "Limited Ver. B", "Regular Ver.", "Member Solo Jacket Ver."],
  "MANIFESTO : DAY 1": ["D Ver.", "J Ver.", "M Ver.", "D : ENGENE Ver.", "J : ENGENE Ver.", "M : ENGENE Ver."],
  "DIMENSION : SENKOU": ["Limited Ver. A", "Limited Ver. B", "Regular Ver.", "Member Solo Jacket Ver."],
  "DIMENSION : ANSWER": ["NO Ver.", "YET Ver."],
  "DIMENSION : DILEMMA": ["SCYLLA Ver.", "ODYSSEUS Ver.", "CHARYBDIS Ver.", "ESSENTIAL Ver."],
  "BORDER : HAKANAI": ["Limited Ver. A", "Limited Ver. B", "Regular Ver.", "Member Solo Jacket Ver."],
  "BORDER : CARNIVAL": ["UP Ver.", "HYPE Ver.", "DOWN Ver."],
  "BORDER : DAY ONE": ["DAWN Ver.", "DUSK Ver."],
};

export const ENHYPEN_ERAS = Object.keys(ENHYPEN_VERSIONS);

export const ENHYPEN_RELEASE_DATES: Record<string, string> = {
  "THE SIN : PARALLEL WORLD": "2026-11-23",
  "THE SIN : BLISS": "2026-08-21",
  "THE SIN : VANISH": "2026-01-16",
  "YOI": "2025-07-29",
  "DESIRE : UNLEASH": "2025-06-05",
  "ROMANCE : UNTOLD -daydream-": "2024-11-11",
  "ROMANCE : UNTOLD": "2024-07-12",
  "MEMORABILIA": "2024-05-13",
  "ORANGE BLOOD": "2023-11-17",
  "YOU": "2023-09-05",
  "DARK BLOOD": "2023-05-22",
  "SADAME": "2022-10-26",
  "MANIFESTO : DAY 1": "2022-07-04",
  "DIMENSION : SENKOU": "2022-05-03",
  "DIMENSION : ANSWER": "2022-01-10",
  "DIMENSION : DILEMMA": "2021-10-12",
  "BORDER : HAKANAI": "2021-07-06",
  "BORDER : CARNIVAL": "2021-04-26",
  "BORDER : DAY ONE": "2020-11-30",
};

export const ENHYPEN_POPUPS = [
  "WALK THE LINE SUMMER EDITION IN CINEMAS POP-UP",
  "DESIRE : UNLEASH Pop-up",
  "ROMANCE : UNTOLD Pop-up",
  "ORANGE BLOOD Pop-up",
  "DARK BLOOD Pop-up",
  "DARK MOON Pop-up",
];

export const ENHYPEN_FANMEETINGS = ["EN-CONNECT : COMPANION", "EN-CONNECT"];
export const ENHYPEN_TOURS = ["BLOOD SAGA", "WALK THE LINE", "WALK THE LINE - SUMMER EDITION", "FATE PLUS", "FATE", "MANIFESTO"];
export const ENHYPEN_SEASONS_GREETINGS = [
  "2027 Season's Greetings",
  "2026 Season's Greetings",
  "2025 Season's Greetings",
  "2024 Season's Greetings",
  "2023 Season's Greetings",
  "2022 Season's Greetings",
  "2021 Season's Greetings",
];
export const ENHYPEN_MEMBERSHIP_KITS = ["ENGENE Membership Kit"];

/** Exact preset matches take priority over generic name heuristics (e.g. ENGENE). */
export function enhypenCategory(name: string): "discografia" | "kits_sg" | "eventos" | null {
  const normalized = name.trim().toLowerCase();
  const matches = (names: string[]) => names.some((n) => n.toLowerCase() === normalized);
  if (matches(ENHYPEN_ERAS)) return "discografia";
  if (matches([...ENHYPEN_SEASONS_GREETINGS, ...ENHYPEN_MEMBERSHIP_KITS])) return "kits_sg";
  if (matches([...ENHYPEN_POPUPS, ...ENHYPEN_FANMEETINGS, ...ENHYPEN_TOURS])) return "eventos";
  return null;
}