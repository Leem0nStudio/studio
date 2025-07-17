import { Suspense } from 'react';
import EditClient from './EditClient';

// El componente de página es un componente de servidor simple.
// Envuelve el componente de cliente en <Suspense> porque EditClient
// necesita acceder a los searchParams, un hook exclusivo del cliente.
export default function EditPage() {
    return (
        <main className="bg-background text-foreground min-h-screen font-body">
            <Suspense fallback={<div className="flex h-screen items-center justify-center">Loading...</div>}>
                <EditClient />
            </Suspense>
        </main>
    );
}
