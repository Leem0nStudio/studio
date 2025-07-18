
import GalleryClient from './GalleryClient';
import { Suspense } from 'react';

// La página de la galería es un componente de servidor.
// Pasa el control al componente de cliente para que maneje la obtención de datos
// del lado del cliente, mostrando estados de carga apropiados.
export default async function GalleryPage() {
  return (
    <main className="bg-background text-foreground min-h-screen">
      <Suspense fallback={<div>Loading...</div>}>
         <GalleryClient initialPresets={[]} error={null} />
      </Suspense>
    </main>
  );
}
