import type { Awardee } from "@/lib/notion";
import { nametagGroup } from "@/lib/nametag";

export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return ((words[0]?.[0] ?? "") + (words[1]?.[0] ?? "")).toUpperCase();
}

/** Nicknames as the tags print them: "AANG" and "jess" in the table become "Aang" and "Jess". */
export function tidyNickname(nickname: string): string {
  const base = nickname === nickname.toUpperCase() ? nickname.toLowerCase() : nickname;
  return base.replace(/(^|[\s/,])(\p{L})/gu, (_, before, letter) => before + letter.toUpperCase());
}

/** The Persiapan Keberangkatan nametag, without its white frame. Everything is
 *  sized from the tag's own width, so it scales like the printed one. */
export default function Nametag({ awardee }: { awardee: Awardee }) {
  const group = nametagGroup(awardee.kelompok);
  const nickname = tidyNickname(awardee.nickname || awardee.name.split(" ")[0]);
  return (
    <span className="nametag">
      {awardee.photo ? (
        // Already resized by the photo route.
        // eslint-disable-next-line @next/next/no-img-element
        <img className="nametag-photo" src={awardee.photo} alt={`Foto ${awardee.name}`} loading="lazy" decoding="async" />
      ) : (
        <span className="nametag-blank" aria-hidden>
          <span className="bloom bloom-card" />
          <span className="font-display">{initials(awardee.name)}</span>
        </span>
      )}
      <span className="nametag-panel" style={{ backgroundImage: `url(${group.panel})` }} aria-hidden />
      <span className="nametag-nick font-display" style={nickname.length > 9 ? { fontSize: `${94 / nickname.length}cqw` } : undefined}>
        {nickname}
      </span>
      <span className="nametag-lines">
        <span style={awardee.name.length > 38 ? { fontSize: `${213 / awardee.name.length}cqw` } : undefined}>{awardee.name}</span>
        <span>PK 236{awardee.number && ` | ${awardee.number}`}</span>
        <b>{group.label}</b>
      </span>
    </span>
  );
}
