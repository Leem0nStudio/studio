
'use client';
import { Suspense } from 'react';
import { characterOptions } from '@/lib/character-options';
import CreatorClient from './CreatorClient';

// A wrapper component to handle suspense boundary for useSearchParams
function CharacterCreatorPageContent() {
  return <CreatorClient characterOptions={characterOptions} />;
}


export default function CharacterCreatorPage() {
  return (
    <Suspense fallback={<div className="h-screen w-full flex items-center justify-center bg-background text-foreground">Loading...</div>}>
      <CharacterCreatorPageContent />
    </Suspense>
  );
}
