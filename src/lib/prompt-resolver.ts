
import type { CategoryData, CharacterConfiguration, OptionValue } from './types';

function getRandomElement<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

const isObject = (val: OptionValue): val is { [key: string]: OptionValue[] } => {
    return typeof val === 'object' && val !== null && !Array.isArray(val);
};

function resolveValue(value: string, allOptions: CategoryData): string {
  // Handle placeholder resolution, e.g., __cof-basemodel/gender-female__
  if (value.startsWith('__') && value.endsWith('__')) {
    let path = value.substring(2, value.length - 2);

    // Handle wildcard resolution, e.g., __cof-basemodel/build-female/*__
    const isWildcard = path.endsWith('/*');
    if (isWildcard) {
        path = path.slice(0, -2);
    }
    
    const pathParts = path.split('/');
    let currentLevel: any = allOptions;
    for (const part of pathParts) {
       if (currentLevel && typeof currentLevel === 'object' && part in currentLevel) {
        currentLevel = currentLevel[part];
      } else {
        return value; // Path not found, return original placeholder
      }
    }
    
    if (isWildcard && isObject(currentLevel)) {
        const subCategories = Object.values(currentLevel).flat();
        const allItems = subCategories.flat() as string[];
        const chosenItem = getRandomElement(allItems);
        return resolveValue(chosenItem, allOptions);
    }
    
    if (Array.isArray(currentLevel)) {
      const chosenValue = getRandomElement(currentLevel as string[]);
      return resolveValue(chosenValue, allOptions);
    }
  }

  // Handle choice syntax, e.g., {option1|option2}
  const choiceRegex = /\{([^}]+)\}/g;
  let resolvedString = value;
  let match;
  // Use a loop to handle multiple choice groups in one string
  while ((match = choiceRegex.exec(value)) !== null) {
      const options = match[1].split('|').map(s => s.trim());
      const choice = getRandomElement(options);
      // Recursively resolve the chosen part
      resolvedString = resolvedString.replace(match[0], resolveValue(choice, allOptions));
  }

  return resolvedString;
}


export function resolvePrompt(
  config: CharacterConfiguration,
  allOptions: CategoryData
): string {
    const resolveConfig = (currentConfig: CharacterConfiguration): string[] => {
        return Object.values(currentConfig).flatMap(value => {
            if (typeof value === 'string') {
              // Start the resolution from the selected value
              return resolveValue(value, allOptions);
            }
            if (typeof value === 'object' && value !== null) {
              // Recurse for nested configuration objects
              return resolveConfig(value);
            }
            return []; // Ignore other types
        });
    }

    const parts = resolveConfig(config);
    
    // Clean up the final prompt string
    const cleanedParts = parts
      .join(', ')
      .replace(/, ,/g, ',') // Remove empty segments
      .replace(/,\s*$/,'') // Remove trailing comma
      .replace(/,+/g, ',') // Collapse multiple commas
      .replace(/,\s/g, ', '); // Ensure consistent spacing

    return `A fantasy character, ${cleanedParts}.`;
}
