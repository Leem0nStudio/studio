export type GearSlot =
  | 'Headgear'
  | 'Hair'
  | 'Face'
  | 'Neck'
  | 'Chest'
  | 'Arms'
  | 'Gloves'
  | 'Belt'
  | 'Legs'
  | 'Boots'
  | 'Extra';

export interface GearItem {
  name: string;
  prompt: string;
}

export type GearData = {
  [key in GearSlot]: GearItem[];
};

export type CharacterConfiguration = {
  [key in GearSlot]?: GearItem;
};

export interface Preset {
  name: string;
  config: CharacterConfiguration;
}
