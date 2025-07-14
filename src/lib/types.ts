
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
  [category:string]: string;
};

export interface Preset {
  name: string;
  config: CharacterConfiguration;
  image?: string;
  story?: string;
  seed?: string;
}

export interface DataPack {
    name: string;
    yamlContent: string;
}

    