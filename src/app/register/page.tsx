import RegisterClient from './RegisterClient';

// La página de registro es un componente de servidor simple.
// Pasa el control al componente de cliente para manejar la lógica de creación de cuenta.
export default function RegisterPage() {
  return (
    <main className="bg-background text-foreground min-h-screen">
      <RegisterClient />
    </main>
  );
}
