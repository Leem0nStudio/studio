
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

    const placeholderRegex = /__([a-zA-Z0-9\-\/]+)(\/\*)?__/g;
    let placeholderMatch;
    while ((placeholderMatch = placeholderRegex.exec(result)) !== null) {
        const path = placeholderMatch[1];
        const isWildcard = placeholderMatch[2] === '/*';
        const foundValue = findPathValue(path, allOptions);

        if (!foundValue) {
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
        }
        
        result = result.replace(placeholderMatch[0], replacement);
    }

    const choiceRegex = /\{([^}]+)\}/g;
    let choiceMatch;
    while ((choiceMatch = choiceRegex.exec(result)) !== null) {
        const options = choiceMatch[1].split('|').map(s => s.trim());
        const choice = getRandomElement(options);
        result = result.replace(choiceMatch[0], choice);
    }

    return result;
}

function resolveRecursively(value: string, allOptions: CategoryData, depth = 0): string {
    if (depth > 20) { // Safety break for deep recursion
        return value;
    }

    let processed = processValue(value, allOptions);
    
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
        
        return Object.values(currentConfig).flatMap(resolveConfig);
    }

    const parts = resolveConfig(config);
    
    const cleanedParts = parts
      .join(', ')
      .replace(/, ,/g, ',')
      .replace(/,\s*$/,'')
      .replace(/,+/g, ',') 
      .replace(/\s,/g, ',')
      .replace(/,\s/g, ', ')
      .trim();

    return `A fantasy character, ${cleanedParts}.`;
}
