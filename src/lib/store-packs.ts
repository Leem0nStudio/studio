
import type { DataPack } from './types';

// This file acts as a centralized catalog for official premium data packs.
// In a real application, this might come from a dedicated database or CMS.
// The name property should be unique and is used as the ID.

const gothicFantasyYaml = `
Armor:
  - Shadow-forged Plate
  - Blood-Rune Chainmail
  - Necromancer's Robes
Upper Torso:
  - Tattered Lord's Cape
  - Vampire's Vest
  - Warlock's Mantle
Head:
  - Horned Helmet of the Damned
  - Crown of Thorns
  - Plague Doctor Mask
`;

const cyberpunkMaidensYaml = `
Upper Torso:
  - Holo-Jacket with Neon Piping
  - Armored Cyber-Corset
  - Data-Weave Tech-Top
Lower Torso:
  - Asymmetrical Synth-Leather Skirt
  - Reinforced Cargo Pants with LED strips
  - High-cut Zero-G Shorts
Head:
  - Neuro-link Visor
  - Augmented Reality Goggles
  - Katana-shaped Hairpins
`;

export const officialStorePacks: Omit<DataPack, 'id' | 'userId'>[] = [
  {
    name: 'GothicFantasySet',
    yamlContent: gothicFantasyYaml.trim(),
    type: 'premium',
    coverImage: 'https://placehold.co/400x500.png',
  },
  {
    name: 'CyberpunkMaidensSet',
    yamlContent: cyberpunkMaidensYaml.trim(),
    type: 'premium',
    coverImage: 'https://storage.googleapis.com/project-osprey-428717-assets/1c0cd9dc-98ba-464a-a169-813c01ac1701.png',
  }
];
