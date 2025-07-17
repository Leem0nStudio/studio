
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

export interface GenerationParameters {
  prompt: string;
  negativePrompt?: string;
  seed?: string;
  sampler?: string;
  cfgScale?: number;
  steps?: number;
  clipSkip?: number;
  baseModel?: string;
  loras?: string[];
}

export interface CharacterImage {
  url: string;
  config: CharacterConfiguration;
  seed: string;
  generationParams?: GenerationParameters;
}

export interface Preset {
  id?: string;
  userId?: string;
  name: string;
  baseConfig: CharacterConfiguration;
  images: CharacterImage[];
  story?: string;
  isPublic?: boolean;
  collection?: string;
}

export interface DataPack {
    id?: string;
    userId?: string;
    name: string;
    yamlContent: string;
    type?: 'free' | 'premium';
    coverImage?: string; // Add cover image field
}
