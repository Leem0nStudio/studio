
import type { CharacterOptions } from './types';

export const maleSfwOptions: CharacterOptions = {
  "Body shape": [
    "Athletic", "Muscular", "Stocky", "Lean", "overweight"
  ],
  "Upper Torso": [
    "bulletproof vest", "back holster", "badge", "buttons", "chest belt", "chest harness", "Medal", "suspenders", "bathrobe", "jumpsuit", "robe", "tunic", "hazmat suit", "overalls", "pajamas", "suit", "tuxedo"
  ],
  "Lower Torso": [
    "crotch armor", "baggy pants", "cargo pants", "chaps", "cutoffs", "gym shorts", "jeans", "kilt", "pants", "shorts", "tight pants", "two-tone pants", "yoga pants", "hakama", "sweatpants"
  ]
};

export const maleNsfwOptions: CharacterOptions = {
  "Body shape": [
    ...maleSfwOptions["Body shape"],
    "musclegut", "emaciated", "obese"
  ],
  "Upper Torso": [
    ...maleSfwOptions["Upper Torso"],
    "naked towel"
  ],
  "Lower Torso": [
    ...maleSfwOptions["Lower Torso"],
    "loincloth"
  ]
};
