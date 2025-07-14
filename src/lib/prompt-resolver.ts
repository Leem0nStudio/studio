
import type { CharacterConfiguration } from './types';

export function resolvePrompt(config: CharacterConfiguration): string {
  // Correctly destructure BOTH hair-related properties first.
  const { 
    'Hair Style': hairStyle, 
    'Hair Color': hairColor, 
    ...otherConfig 
  } = config;

  const otherParts = Object.values(otherConfig)
    .map(value => value?.trim())
    .filter(value => value && value !== " ");

  let prompt = 'A fantasy character';

  if (otherParts.length > 0) {
    prompt += `, ${otherParts.join(', ')}`;
  }

  const hairStyleStr = hairStyle?.trim();
  const hairColorStr = hairColor?.trim();
  
  let hairDescription = '';
  if (hairStyleStr && hairStyleStr !== " " && hairColorStr && hairColorStr !== " ") {
    // Both style and color are present
    hairDescription = `, with ${hairStyleStr} ${hairColorStr} hair`;
  } else if (hairStyleStr && hairStyleStr !== " ") {
    // Only style is present
    hairDescription = `, with ${hairStyleStr} hair`;
  } else if (hairColorStr && hairColorStr !== " ") {
    // Only color is present
    hairDescription = `, with ${hairColorStr} hair`;
  }
  
  prompt += hairDescription;

  if (prompt === 'A fantasy character') {
    return 'A fantasy character.';
  }

  return `${prompt}.`;
}
