
import type { CharacterConfiguration } from './types';

export function resolvePrompt(config: CharacterConfiguration): string {
  const promptParts = Object.values(config)
    .map(value => value.trim())
    .filter(value => value && value !== " "); // Filter out empty or "None" selections

  if (promptParts.length === 0) {
    return 'A fantasy character.';
  }

  return `A fantasy character, ${promptParts.join(', ')}.`;
}
