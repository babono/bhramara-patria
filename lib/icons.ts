import {
  faBookmark, faFeather, faGraduationCap, faHandHoldingHeart, faLightbulb, faMasksTheater, faPeopleGroup,
  type IconDefinition,
} from "@fortawesome/free-solid-svg-icons";

// Categories are written in Notion, so icons are picked by keyword. The first match wins.
const CATEGORIES: [RegExp, IconDefinition][] = [
  [/refleksi/i, faFeather],
  [/tips|beasiswa/i, faLightbulb],
  [/pengabdian/i, faHandHoldingHeart],
  [/studi|riset/i, faGraduationCap],
  [/komunitas/i, faPeopleGroup],
  [/budaya/i, faMasksTheater],
];

export const categoryIcon = (category: string) =>
  CATEGORIES.find(([pattern]) => pattern.test(category))?.[1] ?? faBookmark;
