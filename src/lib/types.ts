export type Category = 'gender' | 'character-class' | 'skin'; // Add other categories here

export interface Option {
  label: string;
  value: string;
}

export interface CategoryData {
  title: string;
  type: 'buttons' | 'select';
  options: Option[];
}

export type CharacterData = {
  [key in Category]: CategoryData;
};

export type CharacterConfiguration = {
  [key in Category]?: string;
};

export interface Preset {
  name: string;
  config: CharacterConfiguration;
}
