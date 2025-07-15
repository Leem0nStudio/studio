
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

const cleanValue = (value: string | string[] | undefined): (string | string[]) | undefined => {
    if (!value) return undefined;
    if (Array.isArray(value)) {
        return value.length > 0 ? value : undefined;
    }
    if (typeof value === 'string' && value.trim() && value.trim() !== " ") {
        return value.trim();
    }
    return undefined;
}


export function resolvePrompt(config: CharacterConfiguration): string {
  // Create a clean copy of the config, filtering out empty/whitespace values.
  const cleanConfig: { [key: string]: (string | string[]) } = {};
  for (const key in config) {
      const value = cleanValue(config[key]);
      if (value) {
          cleanConfig[key] = value;
      }
  }

  if (Object.keys(cleanConfig).length === 0) {
    return 'A fantasy character.';
  }

  const features = { ...cleanConfig };

  const buildInitialPhrase = (): string => {
    const gender = features['Gender'] as string || 'character';
    delete features['Gender'];
    const bodyShape = features['Body shape'] as string;
    delete features['Body shape'];
    
    if (bodyShape) {
        return `A fantasy ${gender} with a ${bodyShape.toLowerCase()} build`;
    }
    return `A fantasy ${gender}`;
  };

  const addHairDescription = (): string => {
      const style = features['Hair Style'] as string;
      delete features['Hair Style'];
      const color = features['Hair Color'] as string;
      delete features['Hair Color'];

      if (!style && !color) return '';
      if (style && color) return `with ${style.toLowerCase()} ${color.toLowerCase()} hair`;
      if (style) return `with ${style.toLowerCase()} hair`;
      return `with ${color.toLowerCase()} hair`; // color only
  };

  const addSkinColor = (): string => {
    const skin = features['skin color'] as string;
    delete features['skin color'];
    // This now creates a specific phrase like ", with tan skin" instead of just ", tan"
    return skin ? `, with ${skin.toLowerCase()}` : '';
  };


  let promptParts: string[] = [buildInitialPhrase()];

  const hair = addHairDescription();
  if (hair) promptParts.push(hair);
  
  const skin = addSkinColor();
  if(skin) promptParts.push(skin);

  // Get remaining features and sort them
  const remainingFeatures = Object.keys(features)
    .sort((a, b) => {
      const indexA = promptOrder.indexOf(a);
      const indexB = promptOrder.indexOf(b);
      if (indexA === -1) return 1;
      if (indexB === -1) return -1;
      return indexA - indexB;
    })
    .flatMap(key => features[key]); // Flatten array values

  // Join the initial parts and add the rest
  let finalPrompt = promptParts.filter(Boolean).join(''); // Use join('') as parts now include their own spacing/commas

  // Clean up starting comma if skin color was the first addition after the main phrase
  if (finalPrompt.startsWith('A fantasy') && finalPrompt.includes(',')) {
      const firstPart = finalPrompt.split(',')[0];
      const rest = finalPrompt.substring(firstPart.length);
      finalPrompt = firstPart + rest.replace(/^,/, '');
  }


  if (remainingFeatures.length > 0) {
    finalPrompt += `, wearing ${remainingFeatures.join(', ')}`;
  }
  
  return `${finalPrompt}.`;
}
