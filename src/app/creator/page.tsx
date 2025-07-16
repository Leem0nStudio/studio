import { Suspense } from 'react';
import CreatorClient from './CreatorClient';
import { commonSfwOptions, commonNsfwOptions } from '@/lib/common-character-options';
import { maleSfwOptions, maleNsfwOptions } from '@/lib/male-character-options';
import { femaleSfwOptions, femaleNsfwOptions } from '@/lib/female-character-options';
import type { GenderCharacterOptions } from '@/lib/types';

// Este es un componente de servidor "inteligente".
// Obtiene los datos de las opciones de personaje y los pasa al componente cliente.
// También envuelve al cliente en un Suspense para manejar el renderizado dinámico.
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
