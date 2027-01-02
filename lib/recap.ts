/** The videos behind the PK-236 story, all from the cohort's own YouTube channel. */
export type Video = { id: string; title: string; length: string; note: string; poster?: string };

export const CHANNEL_URL = "https://www.youtube.com/@pk236bhramarapatria";
export const INSTAGRAM_URL = "https://www.instagram.com/pk236.lpdp/";

/** A still from a video: YouTube keeps a cover and three frames of each. */
export const stillOf = (id: string, frame?: 1 | 2 | 3) => `https://i.ytimg.com/vi/${id}/maxres${frame ?? "default"}.jpg`;
export const watchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export const LPDP_FILM: Video = {
  id: "2JfYvIs5lPo", title: "After movie PK-236", length: "14:04", note: "Diproduksi LPDP RI", poster: stillOf("2JfYvIs5lPo", 3),
};
export const COHORT_FILM: Video = {
  id: "pIHULM5W8No", title: "After movie versi kita sendiri", length: "7:28", note: "Dibuat Divisi Desain, Publikasi, dan Dokumentasi",
  poster: stillOf("pIHULM5W8No", 3),
};
export const SONG: Video = { id: "AucfhL9lZbQ", title: "Lagu angkatan", length: "3:36", note: "Vokal oleh I Kadek Wahyu Pujhana" };
export const PROFILE: Video = { id: "0-HpwSrYKnQ", title: "Profil angkatan", length: "2:24", note: "Tayang dua hari sebelum kita bertemu" };
export const SUKORENO_FILM: Video = {
  id: "8XbSucaUrL8", title: "After movie pengabdian", length: "9:03", note: "Dibuat Divisi Publikasi dan Dokumentasi",
};

export const STREAMS = [
  { id: "eCVYESZQuLA", title: "Kesehatan", length: "3:50:46" },
  { id: "IkkvfHyHA34", title: "Lingkungan", length: "3:50:35" },
  { id: "NFHUiKTKVqk", title: "Pendidikan", length: "3:36:49" },
];
