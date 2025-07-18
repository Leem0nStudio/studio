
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

export interface CivitaiModel {
    name: string;
    urn: string;
    coverImage: string;
    baseModel?: 'SD 1.5' | 'SDXL';
}

export interface LoRA {
  name: string;
  urn: string;
  coverImage: string;
}

export interface CustomResource {
  url: string;
  type: 'checkpoint' | 'lora';
  baseModel: 'SDXL' | 'SD 1.5';
  weight: number;
}

export interface Network {
  model: string; // LoRA URN
  type: 'LoRA';
  strength: number;
}

export interface GenerateImageInput {
  prompt: string;
  negativePrompt?: string;
  model: string;
  userId: string;
  presetId: string;
  apiKey?: string;
  width: number;
  height: number;
  cfgScale: number;
  steps: number;
  quantity: number;
  additionalNetworks?: Network[];
}

export interface GenerateImageOutput {
  token: string;
  jobs: any[];
}


export interface GenerationParameters {
  prompt: string;
  negativePrompt?: string;
  seed?: string;
  sampler?: string;
  cfgScale?: number;
  steps?: number;
  clipSkip?: number;
  baseModel?: string;
}

export interface CharacterImage {
  url: string;
  config: CharacterConfiguration;
  seed: string;
  generationParams?: GenerationParameters;
  isNsfw?: boolean; // Add isNsfw flag to individual images
}

export interface Preset {
  id?: string;
  userId?: string;
  name: string;
  baseConfig: CharacterConfiguration;
  images: CharacterImage[];
  story?: string;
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

// New type for documents in the `public-feed` collection
export interface PublicPost {
  id?: string;
  title: string;
  description?: string;
  imageUrl: string;
  originalPresetId: string;
  authorId: string;
  authorName: string;
  characterData: Preset; // Embed a snapshot of the character data
  createdAt?: any; // Firestore Server Timestamp
  tags: string[];
  isNsfw: boolean;
}

    