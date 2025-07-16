
export type CharacterOptions = {
  [category: string]: string[];
};

export type CategoryOptions = {
  [packName: string]: string[];
}

export type GenderCharacterOptions = {
  Common: CharacterOptions;
  Male: CharacterOptions;
  Female: CharacterOptions;
};

export type CharacterConfiguration = {
  [category:string]: string | string[]; // Allow string or array of strings for multi-select
};

export interface CharacterImage {
  url: string;
  config: CharacterConfiguration;
  seed: string;
}

export interface Preset {
  id?: string;
  userId?: string;
  name: string;
  baseConfig: CharacterConfiguration;
  images: CharacterImage[];
  story?: string;
  isPublic?: boolean;
  collection?: string; // Add collection field
}

export interface DataPack {
    id?: string;
    userId?: string;
    name: string;
    yamlContent: string;
    type?: 'free' | 'premium'; // Add type for monetization
}
