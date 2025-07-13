
import type { CategoryData, CharacterConfiguration, OptionValue } from './types';

function getRandomElement<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function resolveValue(value: string, allOptions: CategoryData): string {
  // Handle wildcard resolution, e.g., __cof-basemodel/build-female/*__
  if (value.includes('/*__')) {
    const basePath = value.replace('__', '').replace('/*__', '');
    const pathParts = basePath.split('/');
    let currentLevel: any = allOptions;
    for (const part of pathParts) {
      if (currentLevel && typeof currentLevel === 'object' && part in currentLevel) {
        currentLevel = currentLevel[part];
      } else {
        return value; // Path not found
      }
    }
    
    if (isObject(currentLevel)) {
        const subCategories = Object.values(currentLevel).flat();
        const allItems = subCategories.flat();
        const chosenItem = getRandomElement(allItems as string[]);
        return resolveValue(chosenItem, allOptions);
    }
  }
  
  // Handle placeholder resolution, e.g., __cof-basemodel/gender-female__
  if (value.startsWith('__') && value.endsWith('__')) {
    const path = value.substring(2, value.length - 2);
    const pathParts = path.split('/');
    let currentLevel: any = allOptions;
    for (const part of pathParts) {
       if (currentLevel && typeof currentLevel === 'object' && part in currentLevel) {
        currentLevel = currentLevel[part];
      } else {
        return value; // Path not found
      }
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
  while ((match = choiceRegex.exec(value)) !== null) {
      const options = match[1].split('|').map(s => s.trim());
      const choice = getRandomElement(options);
      resolvedString = resolvedString.replace(match[0], resolveValue(choice, allOptions));
  }

  return resolvedString.trim();
}

const isObject = (val: OptionValue): val is { [key: string]: OptionValue[] } => {
    return typeof val === 'object' && val !== null && !Array.isArray(val);
};

export function resolvePrompt(
  config: CharacterConfiguration,
  allOptions: CategoryData
): string {
    const resolveConfig = (currentConfig: CharacterConfiguration): string[] => {
        return Object.values(currentConfig).flatMap(value => {
            if (typeof value === 'string') {
              return resolveValue(value, allOptions);
            }
            if (typeof value === 'object' && value !== null) {
              return resolveConfig(value);
            }
            return [];
        });
    }

    const parts = resolveConfig(config);
    const cleanedParts = parts.join(', ').replace(/, ,/g, ',').replace(/, /g, ', ').replace(/,$/,'');
    return `A fantasy character, ${cleanedParts}.`;
}
