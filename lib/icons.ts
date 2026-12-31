import {
  faAddressBook, faArrowRight, faArrowUpRightFromSquare, faBook, faBookOpen, faBookmark, faCalendarDays, faChartLine,
  faCompass, faDownload, faEnvelopeOpenText, faFeather, faFileLines, faFileSignature, faFolderOpen, faGraduationCap,
  faHandHoldingHeart, faHashtag, faHouse, faIdCard, faLightbulb, faLink, faMasksTheater, faMoneyBillTransfer,
  faNewspaper, faPassport, faPenNib, faPeopleGroup, faScaleBalanced, faShieldHeart, faUsers, faWallet,
  type IconDefinition,
} from "@fortawesome/free-solid-svg-icons";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import type { ToolLink } from "@/lib/notion";

// Titles and categories are written in Notion, so icons are picked by keyword.
// The first match wins; put specific words above general ones.
type Rule = [RegExp, IconDefinition];

const pick = (rules: Rule[], text: string, fallback: IconDefinition) =>
  rules.find(([pattern]) => pattern.test(text))?.[1] ?? fallback;

const SECTIONS: Rule[] = [
  [/jurnal/i, faNewspaper],
  [/template|dokumen/i, faFileLines],
  [/komunitas/i, faUsers],
  [/tautan/i, faCompass],
  [/panduan/i, faBookOpen],
];

const LINKS: Rule[] = [
  [/whatsapp/i, faWhatsapp],
  [/visa|imigrasi|paspor/i, faPassport],
  [/akomodasi|tempat tinggal/i, faHouse],
  [/asuransi|kesehatan/i, faShieldHeart],
  [/pencairan/i, faMoneyBillTransfer],
  [/keuangan|allowance|dana/i, faWallet],
  [/hak|kewajiban/i, faScaleBalanced],
  [/laporan/i, faChartLine],
  [/acceptance|\bloa\b/i, faEnvelopeOpenText],
  [/surat|pernyataan/i, faFileSignature],
  [/\bcv\b/i, faIdCard],
  [/esai|rencana/i, faPenNib],
  [/direktori/i, faAddressBook],
  [/kalender|kegiatan/i, faCalendarDays],
  [/media sosial|kanal/i, faHashtag],
  [/buku|panduan/i, faBook],
];

const CATEGORIES: Rule[] = [
  [/refleksi/i, faFeather],
  [/tips|beasiswa/i, faLightbulb],
  [/pengabdian/i, faHandHoldingHeart],
  [/studi|riset/i, faGraduationCap],
  [/komunitas/i, faPeopleGroup],
  [/budaya/i, faMasksTheater],
];

export const sectionIcon = (title: string) => pick(SECTIONS, title, faFolderOpen);
export const linkIcon = (title: string) => pick(LINKS, title, faLink);
export const categoryIcon = (category: string) => pick(CATEGORIES, category, faBookmark);

/** What happens when the row is chosen. */
export const LINK_ACTION: Record<ToolLink["linkType"], IconDefinition> = {
  download: faDownload,
  internal: faArrowRight,
  external: faArrowUpRightFromSquare,
};
