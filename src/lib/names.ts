export const PET_NAMES = [
  "Jaanu",
  "Meri Jannath",
  "Baby",
  "Babe",
  "Huuri",
  "Janeman",
  "Mumma Jaan",
  "Phasli ke hisse",
] as const;

export type PetName = (typeof PET_NAMES)[number];

export type Kind =
  | "note"
  | "apology"
  | "quote"
  | "promise"
  | "reason"
  | "little"
  | "letter"
  | "forever";

export type SeedPiece = {
  id: string;
  title?: string;
  body: string;
  name: PetName;
};
