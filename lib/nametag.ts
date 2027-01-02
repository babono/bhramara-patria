/** The cohort's groups as printed on the nametags: the name on the tag and its own pattern. */
const GROUPS: { match: RegExp; label: string; panel: string }[] = [
  { match: /cendana/i, label: "Cendana", panel: "cendana" },
  { match: /cempaka/i, label: "Bhramara Cempaka", panel: "bhramara-cempaka" },
  { match: /anaphalis|edelweiss/i, label: "Edelweiss Jawa", panel: "anaphalis-javanica" },
  { match: /anggrek/i, label: "Anggrek Bulan", panel: "anggrek-bulan" },
  { match: /arum/i, label: "Arum Dalu", panel: "arum-dalu" },
  { match: /hoya/i, label: "Hoya Multiflora", panel: "hoya-multiflora" },
];

export function nametagGroup(kelompok: string): { label: string; panel: string } {
  const group = GROUPS.find((g) => g.match.test(kelompok));
  return { label: group?.label ?? kelompok, panel: `/assets/nametag/${group?.panel ?? "cendana"}.webp` };
}

/** A group's name in filters and details. The cohort knows Anaphalis Javanica as Edelweiss Jawa. */
export const groupName = (kelompok: string) => kelompok.replace(/anaphalis javanica/i, "Edelweiss Jawa");
