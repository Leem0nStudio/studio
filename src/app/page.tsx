import FeedClient from './FeedClient';
import type { Preset } from '@/lib/types';

// La página principal es ahora un componente de servidor simple.
// Pasa el control al componente de cliente, que se encargará de obtener sus propios datos.
export default function HomePage() {
  const initialPresets: Preset[] = [];

  return (
    <main className="bg-background text-foreground min-h-screen">
      <FeedClient initialPresets={initialPresets} />
    </main>
  );
}
