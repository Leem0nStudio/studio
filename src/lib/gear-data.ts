import type { GearData, GearSlot } from './types';

export const GEAR_SLOTS: GearSlot[] = [
  'Headgear',
  'Hair',
  'Face',
  'Neck',
  'Chest',
  'Arms',
  'Gloves',
  'Belt',
  'Legs',
  'Boots',
  'Extra',
];

export const gearData: GearData = {
  Headgear: [
    { name: 'Iron Helmet', prompt: 'an imposing iron helmet with a nasal guard' },
    { name: 'Leather Hood', prompt: 'a dark, shadowing leather hood' },
    { name: 'Gilded Circlet', prompt: 'a delicate gilded circlet on their brow' },
    { name: 'Horned Helm', prompt: 'a demonic horned helmet' },
    { name: 'Mage Cowl', prompt: 'an enigmatic mage cowl' },
  ],
  Hair: [
    { name: 'Long, Black', prompt: 'long, flowing black hair' },
    { name: 'Short, Blonde Buzzcut', prompt: 'a short, blonde buzzcut' },
    { name: 'Red Braids', prompt: 'intricate red braids' },
    { name: 'White Top-Knot', prompt: 'a stark white top-knot' },
    { name: 'Bald', prompt: 'a clean-shaven, bald head' },
  ],
  Face: [
    { name: 'Jagged Scar', prompt: 'a jagged scar across one eye' },
    { name: 'Gold Monocle', prompt: 'a sophisticated gold monocle' },
    { name: 'Tribal Tattoos', prompt: 'intricate tribal tattoos across the face' },
    { name: 'Gas Mask', prompt: 'a post-apocalyptic gas mask' },
    { name: 'Eyepatch', prompt: 'a simple leather eyepatch' },
  ],
  Neck: [
    { name: 'Ruby Amulet', prompt: 'a glowing ruby amulet around the neck' },
    { name: 'Chain Gorget', prompt: 'a protective chainmail gorget' },
    { name: 'Silk Scarf', prompt: 'a flowing red silk scarf' },
    { name: 'Spiked Collar', prompt: 'a menacing spiked collar' },
  ],
  Chest: [
    { name: 'Steel Plate Armor', prompt: 'gleaming steel plate armor on the chest' },
    { name: 'Leather Tunic', prompt: 'a simple, functional leather tunic' },
    { name: 'Ornate Robes', prompt: 'ornate, embroidered robes' },
    { name: 'Chainmail Shirt', prompt: 'a shirt of interlocking chainmail rings' },
    { name: 'Harness', prompt: 'a complex leather harness with several buckles' },
  ],
  Arms: [
    { name: 'Heavy Pauldrons', prompt: 'heavy, layered steel pauldrons' },
    { name: 'Leather Bracers', prompt: 'sturdy leather bracers on the forearms' },
    { name: 'Bare Arms', prompt: 'strong, bare arms' },
    { name: 'Runic Tattoos', prompt: 'glowing runic tattoos covering the arms' },
  ],
  Gloves: [
    { name: 'Iron Gauntlets', prompt: 'fully articulated iron gauntlets' },
    { name: 'Fingerless Gloves', prompt: 'worn fingerless leather gloves' },
    { name: 'Silk Gloves', prompt: 'fine silk gloves' },
    { name: 'Clawed Gauntlets', prompt: 'gauntlets ending in sharp claws' },
  ],
  Belt: [
    { name: 'Utility Belt', prompt: 'a utility belt with many pouches and vials' },
    { name: 'Chain Belt', prompt: 'a heavy chain belt with a large buckle' },
    { name: 'Ornate Sash', prompt: 'an ornately decorated silk sash' },
    { name: 'Skull Buckle Belt', prompt: 'a thick leather belt with a large skull buckle' },
  ],
  Legs: [
    { name: 'Steel Greaves', prompt: 'protective steel greaves on the legs' },
    { name: 'Leather Trousers', prompt: 'durable leather trousers' },
    { name: 'Armored Kilt', prompt: 'an armored kilt' },
    { name: 'Tattered Loincloth', prompt: 'a simple, tattered loincloth' },
  ],
  Boots: [
    { name: 'Armored Sabatons', prompt: 'heavy armored sabatons on the feet' },
    { name: 'Soft Leather Boots', prompt: 'soft leather boots perfect for stealth' },
    { name: 'Tall Riding Boots', prompt: 'tall, sturdy riding boots' },
    { name: 'Sandals', prompt: 'simple leather sandals' },
  ],
  Extra: [
    { name: 'Tattered Cape', prompt: 'a long, tattered cape billows behind them' },
    { name: 'Angelic Wings', prompt: 'a pair of majestic, white angelic wings' },
    { name: 'Demonic Wings', prompt: 'leathery, demonic wings sprout from their back' },
    { name: 'Floating Runes', prompt: 'arcane runes float and orbit around the character' },
    { name: 'Flaming Aura', prompt: 'a powerful aura of flames surrounds them' },
  ],
};
