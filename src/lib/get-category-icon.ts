import {
  PersonStanding,
  Palette,
  User,
  Shirt,
  Shield,
  Footprints,
  Hand,
  Bone,
  Snail,
  Sparkle,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

// A simple mapping from category names to Lucide icons.
const iconMapping: Record<string, LucideIcon> = {
  'Gender': PersonStanding,
  'Body shape': PersonStanding,
  'skin color': Palette,
  'Head': User,
  'Face': User,
  'Hair Style': User,
  'Hair Color': Palette,
  'Neck': Shirt,
  'Shoulders': Shirt,
  'Upper Torso': Shirt,
  'Breast Shape': Shirt,
  'Breast Size': Shirt,
  'Arms': Hand,
  'Hands': Hand,
  'Waist': Shirt,
  'Lower Torso': Shirt,
  'Legs': Footprints,
  'Feet': Footprints,
  'Armor': Shield,
  'Enhancer': Sparkle,
  'default': Bone,
};

export function getCategoryIcon(category: string): LucideIcon {
  // Find the most relevant key in the mapping.
  const mappedIconKey = Object.keys(iconMapping).find(key =>
    category.toLowerCase().includes(key.toLowerCase())
  );
  
  if (mappedIconKey) {
    return iconMapping[mappedIconKey];
  }

  return Snail; // Return a default "weird" icon if no match is found.
}
