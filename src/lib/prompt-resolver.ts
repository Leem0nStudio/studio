
import type { CharacterConfiguration } from './types';

// The desired order for a more coherent prompt.
const promptOrder = [
  'Gender',
  'Body shape',
  'skin color',
  // Hair is handled separately
  'Head',
  'Face',
  'Neck',
  'Shoulders',
  'Upper Torso',
  'Arms',
  'Hands',
  'Waist',
  'Lower Torso',
  'Legs',
  'Feet',
  'Breast Shape',
  'Breast Size',
  'Enhancer',
  'Armor',
];

export function resolvePrompt(config: CharacterConfiguration): string {
  // Create a clean list of all selected features, filtering out empty ones.
  const features = Object.entries(config)
    .map(([key, value]) => ({ key, value: value?.trim() }))
    .filter(item => item.value && item.value !== " ");

  if (features.length === 0) {
    return 'A fantasy character.';
  }

  const hairStyle = features.find(f => f.key === 'Hair Style')?.value;
  const hairColor = features.find(f => f.key === 'Hair Color')?.value;

  // Filter out hair-related features to avoid duplication in the main list.
  const otherFeatures = features.filter(f => f.key !== 'Hair Style' && f.key !== 'Hair Color');

  // Sort the remaining features based on the desired prompt order.
  const sortedFeatures = otherFeatures
    .sort((a, b) => {
      const indexA = promptOrder.indexOf(a.key);
      const indexB = promptOrder.indexOf(b.key);
      // If a key is not in promptOrder, push it to the end.
      if (indexA === -1) return 1;
      if (indexB === -1) return -1;
      return indexA - indexB;
    })
    .map(f => f.value);
  
  let promptParts = ['A fantasy character'];
  promptParts.push(...sortedFeatures);
  
  let prompt = promptParts.join(', ');

  let hairDescription = '';
  if (hairStyle && hairColor) {
    hairDescription = ` with ${hairStyle} ${hairColor} hair`;
  } else if (hairStyle) {
    hairDescription = ` with ${hairStyle} hair`;
  } else if (hairColor) {
    hairDescription = ` with ${hairColor} hair`;
  }

  prompt += hairDescription;

  return `${prompt}.`;
}
