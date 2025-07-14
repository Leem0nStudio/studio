

'use client';
import { Suspense } from 'react';
import { characterOptions } from '@/lib/character-options';
import CharacterCreatorClient from './CharacterCreatorClient';

// A wrapper component to handle suspense boundary for useSearchParams
function CharacterCreatorPageContent() {
  return <CharacterCreatorClient characterOptions={characterOptions} />;
}


export default function CharacterCreatorPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CharacterCreatorPageContent />
    </Suspense>
  );
}
