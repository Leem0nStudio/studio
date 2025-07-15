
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

export interface Preset {
  name: string;
  config: CharacterConfiguration;
  images?: string[]; // Changed from image: string to images: string[]
  story?: string;
  seed?: string;
}

export interface DataPack {
    name: string;
    yamlContent: string;
}

    

    
