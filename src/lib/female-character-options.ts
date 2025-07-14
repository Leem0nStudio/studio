
import type { CharacterOptions } from './types';

export const femaleSfwOptions: CharacterOptions = {
  "Body shape": [
    "Slim", "Petite", "Curvy", "Chubby", "Voluptuous", "Slender", "plump", "skinny", "short stack"
  ],
  "Upper Torso": [
    "bunnysuit", "romper", "tutu", "armored leotard"
  ],
  "Lower Torso": [
    "bike shorts", "bloomers", "dolphin shorts", "frilled skirt", "half-skirt", "harem pants", "high-low skirt", "high-waist skirt", "layered skirt", "long skirt", "medium skirt", "micro shorts", "microskirt", "overskirt", "pelvic curtain", "pencil skirt", "petticoat", "pleated skirt", "sarong", "skirt", "skirt suit"
  ],
  "Breast Shape": [
    "Natural breasts", "Asymmetrical breasts", "Pointy breasts", "Perky breasts", "Round breasts"
  ],
  "Breast Size": [
    "big breasts", "medium breasts", "small breasts"
  ]
};

export const femaleNsfwOptions: CharacterOptions = {
  "Body shape": [
    ...femaleSfwOptions["Body shape"],
    "fat"
  ],
  "Upper Torso": [
    ...femaleSfwOptions["Upper Torso"],
    "backless leotard", "fishnet bodysuit", "fishnet leotard", "highleg leotard", "leotard", "open robe", "Playboy bunny", "ribbed bodysuit", "ribbed leotard", "side-tie leotard", "sleeveless bodysuit", "sleeveless turtleneck leotard", "strapless leotard", "thong leotard"
  ],
  "Lower Torso": [
    ...femaleSfwOptions["Lower Torso"],
    "bikini armor", "belt skirt", "fishnet skirt", "lowleg shorts", "lowleg skirt", "side-tie skirt"
  ],
  "Breast Shape": [
    ...femaleSfwOptions["Breast Shape"],
    "featureless breasts", "veiny breasts", "Sagging breasts", "breast implants", "swollen breasts"
  ],
  "Breast Size": [
    ...femaleSfwOptions["Breast Size"]
  ]
};
