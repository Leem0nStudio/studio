
export type CharacterOptions = {
  [category: string]: string[];
};

export type CharacterConfiguration = {
  [category: string]: string;
};

export interface Preset {
  name: string;
  config: CharacterConfiguration;
  image?: string; // Add optional image field
  story?: string;
}

export interface DataPack {
    name: string;
    yamlContent: string;
}
