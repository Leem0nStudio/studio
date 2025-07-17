import FeedClient from './FeedClient';

// La página principal es ahora un componente de servidor simple.
// Pasa el control al componente de cliente, que se encargará de obtener sus propios datos.
export default function HomePage() {
  return (
    <main className="bg-background text-foreground min-h-screen">
      <FeedClient />
    </main>
  );
}
