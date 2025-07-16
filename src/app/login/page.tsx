import LoginClient from './LoginClient';

// La página de login es un componente de servidor simple.
// Pasa el control al componente de cliente para manejar la lógica de autenticación.
export default function LoginPage() {
  return (
    <main className="bg-background text-foreground min-h-screen">
      <LoginClient />
    </main>
  );
}
