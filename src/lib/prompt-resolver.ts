
import type { CharacterConfiguration } from './types';

export function resolvePrompt(config: CharacterConfiguration): string {
  // Create a clean list of all selected features, filtering out empty ones.
  const features = Object.entries(config)
    .map(([key, value]) => ({ key, value: value?.trim() }))
    .filter(item => item.value && item.value !== " ");

  const hairStyle = features.find(f => f.key === 'Hair Style')?.value;
  const hairColor = features.find(f => f.key === 'Hair Color')?.value;

  // Filter out hair-related features to avoid duplication.
  const otherFeatures = features
    .filter(f => f.key !== 'Hair Style' && f.key !== 'Hair Color')
    .map(f => f.value);

  let prompt = 'A fantasy character';

  if (otherFeatures.length > 0) {
    prompt += `, ${otherFeatures.join(', ')}`;
  }

  let hairDescription = '';
  if (hairStyle && hairColor) {
    hairDescription = ` with ${hairStyle} ${hairColor} hair`;
  } else if (hairStyle) {
    hairDescription = ` with ${hairStyle} hair`;
  } else if (hairColor) {
    hairDescription = ` with ${hairColor} hair`;
  }

  prompt += hairDescription;
  
  if (prompt === 'A fantasy character') {
    return 'A fantasy character.';
  }

  return `${prompt}.`;
}
