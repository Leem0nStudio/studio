export type OptionValue = string | { [key: string]: OptionValue[] };

export interface Option {
  label: string;
  value: OptionValue;
}

export type Category = string;

export interface CategoryData {
  [key: string]: OptionValue[];
}

export interface CharacterData {
  [key: string]: CategoryData;
}

export type CharacterConfiguration = {
  [key: string]: string | CharacterConfiguration;
};

export interface Preset {
  name: string;
  config: CharacterConfiguration;
}
