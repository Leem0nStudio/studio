
'use client';
import { characterOptions } from '@/lib/character-options';
import CreatorClient from './CreatorClient';

export default function CreatorPage() {
  return <CreatorClient characterOptions={characterOptions} />;
}
