
import { characterOptions } from '@/lib/character-options';
import CharacterCreatorClient from './CharacterCreatorClient';

export default function CharacterCreatorPage() {
  // This is now a Server Component. It can safely import server-side code.
  return <CharacterCreatorClient characterOptions={characterOptions} />;
}
