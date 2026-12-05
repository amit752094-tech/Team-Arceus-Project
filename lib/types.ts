export type IdeaType = "ad hook" | "storefront bundle" | "reel concept";

export interface GeneratedIdea {
  type: IdeaType;
  headline: string;
  angle: string;
}

export interface TasteProfile {
  label: string;
  roast: string;
}

export interface TasteProfiles {
  all_approved: TasteProfile;
  mostly_approved: TasteProfile;
  mostly_trashed: TasteProfile;
  all_trashed: TasteProfile;
}

export interface GenerateResponse {
  ideas: GeneratedIdea[];
  profiles: TasteProfiles;
}

export interface SampleBrand {
  chipLabel: string;
  brandName: string;
  whatYouSell: string;
}

export const SAMPLE_BRANDS: SampleBrand[] = [
  {
    chipLabel: "matcha snack brand",
    brandName: "chabash",
    whatYouSell: "ceremonial matcha dusted almonds and oat crunch",
  },
  {
    chipLabel: "handloom kurta label",
    brandName: "tana bana",
    whatYouSell: "breathable handloom cotton kurtas for humid city days",
  },
  {
    chipLabel: "mineral sunscreen",
    brandName: "dhoop",
    whatYouSell: "zero-white-cast zinc sunscreen for sweaty commutes",
  },
];
