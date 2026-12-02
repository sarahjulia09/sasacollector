import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { allPaid, parseStages } from "@/lib/payment-stages";
import {
  ENHYPEN_ERAS,
  ENHYPEN_VERSIONS,
  ENHYPEN_POPUPS,
  ENHYPEN_FANMEETINGS,
  ENHYPEN_TOURS,
  ENHYPEN_SEASONS_GREETINGS,
  ENHYPEN_MEMBERSHIP_KITS,
} from "@/lib/enhypen-presets";

export type Group = Tables<"collection_groups">;
export type Era = Tables<"collection_eras">;
export type Item = Tables<"expenses">;

export const DEFAULT_GROUPS = [
  { name: "Stray Kids", slug: "stray-kids" },
  { name: "P1Harmony", slug: "p1harmony" },
  { name: "ENHYPEN", slug: "enhypen" },
] as const;

/** Eras pré-definidas por grupo (chave = slug do grupo), da mais recente para a mais antiga. */
export const PRESET_ERAS: Record<string, string[]> = {
  enhypen: ENHYPEN_ERAS,
  "stray-kids": [
    "SUIATSU",
    "THIS & THAT",
    "DO IT",
    "HOLLOW",
    "KARMA",
    "HOP",
    "GIANT",
    "ATE",
    "ROCK-STAR",
    "SOCIAL PATH",
    "5-STAR",
    "THE SOUND",
    "MAXIDENT",
    "CIRCUS",
    "ODDINARY",
    "Christmas EveL",
    "NOEASY",
    "SKZ2020",
    "ALL IN",
    "IN LIFE",
    "GO LIVE",
    "Clé : LEVANTER",
    "Clé 2 : Yellow Wood",
    "Clé 1 : MIROH",
    "I am YOU",
    "I am WHO",
    "I am NOT",
    "Mixtape",
  ],
  p1harmony: [
    "UNIQUE JAPAN EDITION",
    "UNIQUE",
    "DUH!",
    "SAD SONG",
    "Killin' It",
    "HARMONY : SET IN",
    "HARMONY : ALL IN",
    "HARMONY : ZERO IN",
    "DISHARMONY : FIND OUT",
    "DISHARMONY : BREAK OUT",
    "DISHARMONY : STAND OUT",
    "Love & P1ece : The Best of P1Harmony",
  ],
};
/** Versões dos álbuns pré-definidas. */
export const PRESET_VERSIONS: Record<string, Record<string, string[]>> = {
  enhypen: ENHYPEN_VERSIONS,
  "stray-kids": {
    SUIATSU: ["Limited Ver. A", "Limited Ver. B", "Regular Ver.", "FC Ver.", "Member Solo Ver."],
    "THIS & THAT": [
      "THIS Ver.",
      "THAT Ver.",
      "TRUCK Ver.",
      "FANS Ver.",
      "& Ver."
    ],
    HOLLOW: ["Limited Ver. A", "Limited Ver. B", "Regular Ver.", "Fanclub Member Ver."],
    KARMA: [
      "Karma (Limited Edition)",
      "Ceremony Ver.",
      "Hooray Ver.",
      "Compact Ver.",
      "Accordion Ver.",
      "SKZOO Ver. / Nemo",
      "Crystal Clear Vinyl",
      "Graphite Vinyl",
      "Clear Sapphire Vinyl",
    ],
    "DO IT": ["DO Ver. (Limited Edition)", "IT Ver.", "Accordion Ver.", "Platform PLVE Ver."],
    HOP: ["SKZHOP Ver.", "ACCORDION Ver.", "Platform Album NEMO Ver.", "HIP TAPE"],
    GIANT: ["Limited Ver. A", "Limited Ver. B", "Regular Ver.", "Member Ver."],
    ATE: [
      "Ate Ver.",
      "Chk Chk Ver.",
      "Boom Ver.",
      "Accordion Ver.",
      "Letter Ver.",
      "Platform Album NEMO Ver.",
    ],
    "ROCK-STAR": ["ROCK Ver.", "STAR Ver.", "POSTCARD Ver.", "LIMITED STAR Ver.", "HEADLINER Ver."],
    "SOCIAL PATH": ["Limited Ver. A", "Limited Ver. B", "Regular Ver.", "Fanclub Member Ver."],
    "5-STAR": ["VER. A", "VER. B", "VER. C", "LIMITED VER.", "DIGIPACK Ver."],
    "THE SOUND": ["Limited Ver. A", "Limited Ver. B", "Regular Ver.", "Fanclub Member Ver."],
    MAXIDENT: ["T-CRUSH Ver.", "HEART Ver.", "GO Ver. (Limited)", "CASE Ver."],
    CIRCUS: ["Limited Ver. A", "Limited Ver. B", "Regular Ver.", "Fanclub Member Ver."],
    ODDINARY: ["SCANNING Ver.", "MASK OFF Ver.", "FRANKENSTEIN Ver. (Limited)", "JEWEL CASE Ver."],
    "Christmas EveL": ["Limited Ver.", "Standard Ver."],
    NOEASY: ["A Type", "B Type", "Limited Ver.", "Jewel Case Ver."],
    SKZ2020: ["first press limited", "Regular Ver.", "period time limited","complete limited edition "],
    "ALL IN": ["Limited Ver. A", "Limited Ver. B", "Limited Ver. C", "Regular Ver."],
    "IN LIFE": ["A Type", "B Type"],
    "GO LIVE": ["A Type", "B Type", "C Type", "Limited Ver."],
    "Clé : LEVANTER": ["CLE Ver.", "LEVANTER Ver.", "Limited Ver."],
    "Clé 2 : Yellow Wood": ["CLE Ver.", "YELLOW WOOD Ver.", "Limited Ver."],
    "Clé 1 : MIROH": ["MIROH Ver.", "CLE Ver.", "Limited Ver."],
    "I am YOU": ["I am Ver.", "YOU Ver."],
    "I am WHO": ["I am Ver.", "WHO Ver."],
    "I am NOT": ["I am Ver.", "NOT Ver."],
    Mixtape: ["Standard Ver."],
  },
  p1harmony: {
    "UNIQUE JAPAN EDITION": ["A Ver.", "B Ver.", "C Ver."],
    UNIQUE: ["A Ver.", "B Ver.", "C Ver.", "Compact Ver.", "Light Ver.", "FaNCy Ver."],
    "DUH!": ["D Ver.", "U Ver.", "H Ver.", "Compact Ver.", "PLVE Ver.", "Nemo Ver."],
    "SAD SONG": ["SAD Ver.", "SONG Ver.", "Platform Album NEMO Ver."],
    "Killin' It": ["Super Ver.", "Main Ver.", "Platform Album NEMO Ver."],
    "HARMONY : SET IN": ["SET IN Ver.", "STEP IN Ver.", "GROW IN Ver."],
    "HARMONY : ALL IN": ["ALL IN Ver.", "FLOW IN Ver.", "STAY IN Ver."],
    "DISHARMONY : FIND OUT": ["FIND OUT Ver.", "WORLD Ver.", "TRACK Ver."],
    "DISHARMONY : BREAK OUT": ["BREAK OUT Ver.", "FREAK OUT Ver."],
    "DISHARMONY : STAND OUT": ["STAND OUT Ver."],
    "Love & P1ece : The Best of P1Harmony": ["Standard Ver."],
  },
};

/** Pop-up stores por grupo, do mais recente para o mais antigo. */
export const PRESET_POPUPS: Record<string, string[]> = {
  enhypen: ENHYPEN_POPUPS,
  "stray-kids": [
    "Odd & Fresh",
    "SKZOO EVERYWHERE ALL AROUND THE WORLD",
    "Stray Kids World Tour POPUP STORE",
    "Do It Pop-Up Store",
    "SKZOO Magic School",
    "HOP",
    "ATE",
    "THE VICTORY (Japão)",
    "THE VICTORY",
  ],
  p1harmony: ["hello82 Tour Merch POP-UP", "P1Harmony : EX POP-UP"],
};

/** Fanmeetings por grupo, do mais recente para o mais antigo. */
export const PRESET_FANMEETINGS: Record<string, string[]> = {
  enhypen: ENHYPEN_FANMEETINGS,
  "stray-kids": [
    "STAY in Our Little House",
    "SKZ 5'CLOCK",
    "SKZ TOY WORLD",
    "SKZ'S MAGIC SCHOOL",
    "PILOT : FOR ★★★★★",
    "2nd #LoveSTAY 'SKZ'S CHOCOLATE FACTORY'",
    "STAYing Home Meeting",
    "1st #LoveSTAY 'SKZ-X'",
  ],
  p1harmony: ["P1uspace H : Horror Haven"],
};

/** Turnês / concerts por grupo, do mais recente para o mais antigo. */
export const PRESET_TOURS: Record<string, string[]> = {
  enhypen: ENHYPEN_TOURS,
  p1harmony: ["P1ustage H : MOST WANTED", "P1ustage H : UTOP1A", "P1ustage H : PEACE"],
};

/** Seasons Greetings por grupo, da edição mais recente para a mais antiga. */
export const PRESET_SEASONS_GREETINGS: Record<string, string[]> = {
  enhypen: ENHYPEN_SEASONS_GREETINGS,
  "stray-kids": [
    "2027 Season's Greetings [Paper Tale]",
    "2027 Season's Greetings [WAVE MAKER]",
    "2026 Season's Greetings [Starlight Supper Club]",
    "2025 Season's Greetings [The Street Kids]",
    "2024 Season's Greetings [Perfect Day with SKZ]",
    "2023 Season's Greetings [SKZ'S Mini World]",
    "2022 Season's Greetings [Room, mates]",
  ],
  p1harmony: [
    "Season's Greetings",
    "Season's Greetings [P1ece of Harmony]",
    "Season's Greetings [CODE NAME P1H]",
    "Season's Greetings [SUPER HERO'S OFF THE RECORDS]",
  ],
};

/** Kits de membership por grupo. */
export const PRESET_MEMBERSHIP_KITS: Record<string, string[]> = {
  enhypen: ENHYPEN_MEMBERSHIP_KITS,
  "stray-kids": [
    "0th Generation (2018–2019)",
    "1st Generation (2019–2021) - STAY 1st Kit",
    "2nd Generation (2021–2022) - You make Stray Kids STAY",
    "3rd Generation (2022–2023) - Home Sweet Home",
    "4th Generation (2024–2025) - STAY HIDEOUT",
    "5th Generation (2025–2026) - Stay Over The Rain",
    "6th Generation (2026–2027) - Stay With Your Wings",
  ],
  p1harmony: ["P1ece Membership Kit"],
};

export function presetErasFor(groupName: string) {
  return PRESET_ERAS[slugify(groupName)] ?? [];
}

export function presetVersionsFor(groupName: string, eraName: string) {
  const versions = PRESET_VERSIONS[slugify(groupName)];
  if (!versions) return [];

  const presetEra = Object.keys(versions).find(
    (name) => name.trim().toLowerCase() === eraName.trim().toLowerCase(),
  );
  return presetEra ? versions[presetEra] : [];
}

export function presetPopupsFor(groupName: string) {
  return PRESET_POPUPS[slugify(groupName)] ?? [];
}

export function presetFanmeetingsFor(groupName: string) {
  return PRESET_FANMEETINGS[slugify(groupName)] ?? [];
}

export function presetToursFor(groupName: string) {
  return PRESET_TOURS[slugify(groupName)] ?? [];
}

export function presetSeasonsGreetingsFor(groupName: string) {
  return PRESET_SEASONS_GREETINGS[slugify(groupName)] ?? [];
}

export function presetMembershipKitsFor(groupName: string) {
  return PRESET_MEMBERSHIP_KITS[slugify(groupName)] ?? [];
}

export async function deleteEraCascade(eraId: string, userId: string) {
  const { error: expenseError } = await supabase
    .from("expenses")
    .delete()
    .eq("era_id", eraId)
    .eq("user_id", userId);
  if (expenseError) throw expenseError;

  const { error: eraError } = await supabase
    .from("collection_eras")
    .delete()
    .eq("id", eraId)
    .eq("user_id", userId);
  if (eraError) throw eraError;
}

export async function deleteGroupCascade(groupId: string, userId: string) {
  const { error: expensesError } = await supabase
    .from("expenses")
    .delete()
    .eq("group_id", groupId)
    .eq("user_id", userId);
  if (expensesError) throw expensesError;

  const { error: erasError } = await supabase
    .from("collection_eras")
    .delete()
    .eq("group_id", groupId)
    .eq("user_id", userId);
  if (erasError) throw erasError;

  const { error: groupError } = await supabase
    .from("collection_groups")
    .delete()
    .eq("id", groupId)
    .eq("user_id", userId);
  if (groupError) throw groupError;
}

export function useCollection(userId: string) {
  return useQuery({
    queryKey: ["collection", userId],
    queryFn: async () => {
      const { data: groupsData, error: groupsError } = await supabase
        .from("collection_groups")
        .select("*")
        .order("name");
      if (groupsError) throw groupsError;

      const groups = groupsData ?? [];

      const [e, i] = await Promise.all([
        supabase.from("collection_eras").select("*").order("name"),
        supabase.from("expenses").select("*").order("due_date"),
      ]);
      if (e.error || i.error) throw e.error ?? i.error;
      const items = (i.data ?? []).map((item) => {
        const stages = parseStages(item.stages);
        return { ...item, paid: allPaid(item.item_paid, stages), stages };
      });
      return { groups: groups as Group[], eras: e.data as Era[], items: items as Item[] };
    },
  });
}

export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
