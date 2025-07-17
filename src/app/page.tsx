import { Suspense } from 'react';
import CreatorClient from './creator/CreatorClient';
import { commonSfwOptions, commonNsfwOptions } from '@/lib/common-character-options';
import { maleSfwOptions, maleNsfwOptions } from '@/lib/male-character-options';
import { femaleSfwOptions, femaleNsfwOptions } from '@/lib/female-character-options';
import type { GenderCharacterOptions } from '@/lib/types';

// The main page is now the Character Creator, making it the central focus.
// It fetches character option data and passes it to the client component.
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
    <main className="bg-background text-foreground min-h-screen font-body">
        <Suspense>
          <CreatorClient sfwOptions={sfwGenderOptions} nsfwOptions={nsfwGenderOptions} />
        </Suspense>
    </main>
  );
}
