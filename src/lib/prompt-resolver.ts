
import type { CategoryData, CharacterConfiguration, OptionValue } from './types';

function getRandomElement<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

const isObject = (val: OptionValue): val is { [key: string]: OptionValue[] } => {
    return typeof val === 'object' && val !== null && !Array.isArray(val);
};

function findPath(path: string, allOptions: CategoryData) {
    const pathParts = path.split('/');
    let currentLevel: any = allOptions;
    for (const part of pathParts) {
        if (currentLevel && typeof currentLevel === 'object' && part in currentLevel) {
            currentLevel = currentLevel[part];
        } else {
            return undefined; // Path not found
        }
    }
    return currentLevel;
}

function resolveValue(value: string, allOptions: CategoryData): string {
    let result = value;

    // Handle placeholder resolution, e.g., __cof-basemodel/gender-female__
    const placeholderRegex = /__([a-zA-Z0-9\-\/]+)(\/\*)?__/g;
    let placeholderMatch;
    while ((placeholderMatch = placeholderRegex.exec(result)) !== null) {
        let path = placeholderMatch[1];
        const isWildcard = placeholderMatch[2] === '/*';
        
        let targetValue = findPath(path, allOptions);

        if (targetValue) {
            if (isWildcard && isObject(targetValue)) {
                const subCategories = Object.values(targetValue).flat();
                const allItems = subCategories.flat() as string[];
                const chosenItem = getRandomElement(allItems);
                result = result.replace(placeholderMatch[0], resolveValue(chosenItem, allOptions));

            } else if(Array.isArray(targetValue)) {
                const chosenValue = getRandomElement(targetValue as string[]);
                result = result.replace(placeholderMatch[0], resolveValue(chosenValue, allOptions));
            }
        }
    }

    // Handle choice syntax, e.g., {option1|option2}
    const choiceRegex = /\{([^}]+)\}/g;
    let choiceMatch;
    while ((choiceMatch = choiceRegex.exec(result)) !== null) {
        const options = choiceMatch[1].split('|').map(s => s.trim());
        const choice = getRandomElement(options);
        result = result.replace(choiceMatch[0], resolveValue(choice, allOptions));
    }

    return result;
}


export function resolvePrompt(
  config: CharacterConfiguration,
  allOptions: CategoryData
): string {
    const resolveConfig = (currentConfig: CharacterConfiguration | string): string[] => {
        if (typeof currentConfig === 'string') {
            return [resolveValue(currentConfig, allOptions)];
        }
        
        return Object.values(currentConfig).flatMap(resolveConfig);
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
