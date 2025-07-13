import type { CharacterData } from './types';

export const characterData: CharacterData = {
  gender: {
    title: 'Gender',
    type: 'buttons',
    options: [
      { label: 'Female', value: 'female' },
      { label: 'Male', value: 'male' },
      { label: 'Androgynous', value: 'androgynous' },
    ],
  },
  'character-class': {
    title: 'Character Class',
    type: 'select',
    options: [
      { label: 'Priest', value: 'Priest' },
      { label: 'Warrior', value: 'Warrior' },
      { label: 'Mage', value: 'Mage' },
      { label: 'Rogue', value: 'Rogue' },
      { label: 'Paladin', value: 'Paladin' },
      { label: 'Necromancer', value: 'Necromancer' },
    ],
  },
  skin: {
    title: 'Skin',
    type: 'buttons',
    options: [
      { label: 'Tan Skin', value: 'tan skin' },
      { label: 'Light Olive Skin', value: 'light olive skin' },
      { label: 'Pale Skin', value: 'pale skin' },
      { label: 'Dark Skin', value: 'dark skin' },
      { label: 'Green Skin', value: 'green orcish skin'},
    ]
  }
};
