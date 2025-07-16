import GalleryClient from './GalleryClient';

// La página de la galería es un componente de servidor simple.
// Pasa el control al componente de cliente, que es el responsable de
// obtener y mostrar los personajes del usuario autenticado.
export default function GalleryPage() {
  return (
    <main className="bg-background text-foreground min-h-screen">
      <GalleryClient />
    </main>
  );
}
