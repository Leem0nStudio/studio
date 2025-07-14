
import { Suspense } from 'react';
import CreatorClient from './CreatorClient';
import { commonSfwOptions, commonNsfwOptions } from '@/lib/common-character-options';
import { maleSfwOptions, maleNsfwOptions } from '@/lib/male-character-options';
import { femaleSfwOptions, femaleNsfwOptions } from '@/lib/female-character-options';
import type { GenderCharacterOptions } from '@/lib/types';

// This is a "smart" container that handles data fetching and passes it to the client component.
// It also wraps the client in a Suspense boundary to handle Next.js's dynamic rendering.
export default function CreatorPage() {
  const sfwGenderOptions: GenderCharacterOptions = {
    Common: commonSfwOptions,
    Male: maleSfwOptions,
    Female: femaleSfwOptions,
  };

  const nsfwGenderOptions: GenderCharacterOptions = {
    Common: commonNsfwOptions,
    Male: maleNsfwOptions,
    Female: femaleNsfwOptions,
  };

  return (
    <Suspense>
      <CreatorClient sfwOptions={sfwGenderOptions} nsfwOptions={nsfwGenderOptions} />
    </Suspense>
  );
}
