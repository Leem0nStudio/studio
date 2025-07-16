import ProfileClient from './ProfileClient';

// La página de perfil es un componente de servidor simple.
// Pasa el control al componente de cliente para manejar la lógica de perfil de usuario.
export default function ProfilePage() {
  return (
    <main className="bg-background text-foreground min-h-screen">
      <ProfileClient />
    </main>
  );
}
