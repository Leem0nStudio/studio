import { Suspense } from 'react';
import CreatorClient from './CreatorClient';
import { commonCharacterOptions } from '@/lib/common-character-options';
import { maleCharacterOptions } from '@/lib/male-character-options';
import { femaleCharacterOptions } from '@/lib/female-character-options';

// This is a "smart" container that handles data fetching and passes it to the client component.
// It also wraps the client in a Suspense boundary to handle Next.js's dynamic rendering.
export default function CreatorPage() {
  const genderOptions = {
    Common: commonCharacterOptions,
    Male: maleCharacterOptions,
    Female: femaleCharacterOptions,
  };

  return (
    <Suspense>
      <CreatorClient characterOptions={genderOptions} />
    </Suspense>
  );
}
