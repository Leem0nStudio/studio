
import type { CharacterConfiguration } from './types';

// The desired order for the rest of the features.
const promptOrder = [
  'Body shape',
  'skin color',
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
  // Create a clean list of all selected features, filtering out empty or whitespace-only ones.
  const allFeatures: { key: string; value: string | string[] }[] = Object.entries(config)
    .map(([key, value]) => ({ key, value }))
    .filter(item => {
      if (Array.isArray(item.value)) {
        return item.value.length > 0;
      }
      return typeof item.value === 'string' && item.value.trim() && item.value.trim() !== " ";
    });

  if (allFeatures.length === 0) {
    return 'A fantasy character.';
  }

  const findAndRemove = (key: string) => {
    const index = allFeatures.findIndex(f => f.key === key);
    if (index > -1) {
      return allFeatures.splice(index, 1)[0].value;
    }
    return undefined;
  };

  const gender = findAndRemove('Gender');
  const hairStyle = findAndRemove('Hair Style');
  const hairColor = findAndRemove('Hair Color');

  // Sort the remaining features based on the desired prompt order.
  const sortedOtherFeatures = allFeatures
    .sort((a, b) => {
      const indexA = promptOrder.indexOf(a.key);
      const indexB = promptOrder.indexOf(b.key);
      if (indexA === -1) return 1;
      if (indexB === -1) return -1;
      return indexA - indexB;
    })
    .flatMap(f => (Array.isArray(f.value) ? f.value : [f.value])); // Flatten array values
  
  let promptParts: (string | undefined)[] = ['A fantasy character'];
  if (gender && typeof gender === 'string') {
    promptParts.push(gender);
  }
  
  let hairDescription = '';
  if (hairStyle && hairColor) {
    hairDescription = `with ${hairStyle} ${hairColor} hair`;
  } else if (hairStyle) {
    hairDescription = `with ${hairStyle} hair`;
  } else if (hairColor) {
    hairDescription = `with ${hairColor} hair`;
  }

  if (hairDescription) {
    promptParts.push(hairDescription);
  }

  promptParts.push(...sortedOtherFeatures);
  
  return `${promptParts.filter(Boolean).join(', ')}.`;
}

    