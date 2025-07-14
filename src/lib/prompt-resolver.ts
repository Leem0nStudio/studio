
import type { CharacterConfiguration } from './types';

export function resolvePrompt(config: CharacterConfiguration): string {
  const { 'Hair Style': hairStyle, 'Hair Color': hairColor, ...otherConfig } = config;

  const otherParts = Object.values(otherConfig)
    .map(value => value?.trim())
    .filter(value => value && value !== " ");

  let prompt = 'A fantasy character';

  if (otherParts.length > 0) {
    prompt += `, ${otherParts.join(', ')}`;
  }

  const hairStyleStr = hairStyle?.trim();
  const hairColorStr = hairColor?.trim();

  if (hairStyleStr && hairStyleStr !== " " && hairColorStr && hairColorStr !== " ") {
    prompt += `, with ${hairStyleStr} ${hairColorStr} hair`;
  } else if (hairStyleStr && hairStyleStr !== " ") {
    prompt += `, with ${hairStyleStr} hair`;
  } else if (hairColorStr && hairColorStr !== " ") {
    prompt += `, with ${hairColorStr} hair`;
  }
  
  if (prompt === 'A fantasy character') {
    return 'A fantasy character.';
  }

  return `${prompt}.`;
}
