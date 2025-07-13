
import type { CategoryData, CharacterConfiguration, OptionValue } from './types';

const isObject = (val: OptionValue): val is { [key: string]: OptionValue[] } => {
    return typeof val === 'object' && val !== null && !Array.isArray(val);
};

function getRandomElement<T>(arr: T[]): T {
  if (!arr || arr.length === 0) {
    return '' as T;
  }
  return arr[Math.floor(Math.random() * arr.length)];
}


function findPathValue(path: string, allOptions: CategoryData): OptionValue | undefined {
    const pathParts = path.split('/');
    let currentLevel: any = allOptions;
    for (const part of pathParts) {
        if (currentLevel && typeof currentLevel === 'object' && part in currentLevel) {
            currentLevel = currentLevel[part];
        } else {
            return undefined;
        }
    }
    return currentLevel;
}


function processValue(value: string, allOptions: CategoryData): string {
    let result = value;

    // First, resolve any placeholders like __path/to/key__ or __path/to/key/*__
    const placeholderRegex = /__([a-zA-Z0-9\-\/]+)(\/\*)?__/g;
    let placeholderMatch;
    while ((placeholderMatch = placeholderRegex.exec(result)) !== null) {
        const path = placeholderMatch[1];
        const isWildcard = placeholderMatch[2] === '/*';
        const foundValue = findPathValue(path, allOptions);

        if (foundValue === undefined) {
            result = result.replace(placeholderMatch[0], `[path not found: ${path}]`);
            continue;
        }

        let replacement = '';
        if (isWildcard && isObject(foundValue)) {
            const allSubOptions = Object.values(foundValue).flat().map(v => String(v));
            replacement = getRandomElement(allSubOptions);
        } else if (Array.isArray(foundValue)) {
            replacement = getRandomElement(foundValue.map(v => String(v)));
        } else if (typeof foundValue === 'string') {
            replacement = foundValue;
        } else {
            replacement = `[cannot resolve value for: ${path}]`;
        }
        
        // Use a function for replacement to avoid issues with special characters
        result = result.replace(placeholderMatch[0], () => replacement);
    }

    // Second, resolve any random choices like {option1|option2}
    const choiceRegex = /\{([^}]+)\}/g;
    let choiceMatch;
    while ((choiceMatch = choiceRegex.exec(result)) !== null) {
        const options = choiceMatch[1].split('|').map(s => s.trim());
        const choice = getRandomElement(options);
        result = result.replace(choiceMatch[0], () => choice);
    }

    return result;
}

function resolveRecursively(value: string, allOptions: CategoryData, depth = 0): string {
    if (depth > 20) { // Safety break for deep recursion
        console.error("Recursion limit reached for value:", value);
        return value;
    }

    let processed = processValue(value, allOptions);
    
    // If there are still placeholders, recurse
    if (processed.includes('__')) {
       processed = resolveRecursively(processed, allOptions, depth + 1);
    }
    
    return processed;
}


export function resolvePrompt(
  config: CharacterConfiguration,
  allOptions: CategoryData
): string {
    
    const resolveConfig = (currentConfig: CharacterConfiguration | string): string[] => {
        if (typeof currentConfig === 'string') {
            return [resolveRecursively(currentConfig, allOptions)];
        }
        
        // Sort keys to process 'gender' before other things if possible
        const sortedKeys = Object.keys(currentConfig).sort((a, b) => {
            if (a === 'gender') return -1;
            if (b === 'gender') return 1;
            return 0;
        });

        return sortedKeys.flatMap(key => resolveConfig(currentConfig[key]));
    }

    const parts = resolveConfig(config);
    
    // Clean up the final prompt string
    const cleanedParts = parts
      .join(', ')
      .replace(/, ,/g, ',') // Replace double commas
      .replace(/,+/g, ',')   // Replace multiple commas with a single one
      .replace(/,\s*$/,'')   // Remove trailing comma
      .replace(/\s,/g, ',')  // Remove space before comma
      .replace(/, \./, '.') // Remove comma before a period.
      .replace(/,\s*,/g, ',') // Handle multiple commas and spaces
      .trim();

    return `A fantasy character, ${cleanedParts}.`;
}
