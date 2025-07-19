
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, BookOpen, Layers, Users } from 'lucide-react';
import { CharacterCard } from '@/components/character/CharacterCard';
import { admin } from '@/lib/server/firebase-admin';
import type { PublicPost } from '@/lib/types';
import { officialStorePacks } from '@/lib/store-packs';
import { Badge } from '@/components/ui/badge';

// Fetch latest 4 characters from the public feed
async function getFeaturedCharacters() {
  // This is the critical fix: Check if the admin app is initialized before using it.
  if (!admin.apps.length) {
    console.warn("Firebase Admin not initialized, skipping featured characters fetch.");
    return [];
  }
  
  const db = admin.firestore();

  try {
    const feedQuery = await db.collection('public-feed')
      .orderBy('createdAt', 'desc')
      .limit(4)
      .get();
    
    return feedQuery.docs.map(doc => ({ id: doc.id, ...doc.data() } as PublicPost));
  } catch (error) {
    console.error("Failed to fetch featured characters:", error);
    return [];
  }
}

export default async function LandingPage() {
  const featuredCharacters = await getFeaturedCharacters();

  return (
    <div className="bg-background text-foreground">
      {/* Hero Section */}
      <section className="py-20 sm:py-32 border-b">
        <div className="container mx-auto px-4 text-center">
          <Badge variant="outline" className="mb-4">Da rienda suelta a tu imaginación</Badge>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight mb-4 font-headline">
            El motor de personajes definitivo con IA
          </h1>
          <p className="max-w-2xl mx-auto text-lg text-muted-foreground mb-8">
            Crea, visualiza y da vida a personajes únicos con el poder de la IA generativa. Desde prompts detallados hasta visuales impresionantes, tu historia comienza aquí.
          </p>
          <div className="flex justify-center gap-4">
            <Link href="/creator">
              <Button size="lg">
                Comienza a Crear <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/feed">
              <Button size="lg" variant="outline">
                Explora el Feed
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Characters Section */}
      {featuredCharacters.length > 0 && (
        <section className="py-20 bg-muted/20">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-2 font-headline">Personajes Destacados</h2>
            <p className="text-muted-foreground text-center mb-8">
              Mira lo que la comunidad ha estado creando.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredCharacters.map(post => (
                 <Link href={`/character/${post.originalPresetId}`} key={post.id} passHref>
                    <CharacterCard
                        preset={{ id: post.originalPresetId, name: post.title, images: [{ url: post.imageUrl, config: {}, seed: '' }], baseConfig: {} }}
                        className="h-full"
                    />
                 </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* New Data Packs Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-2 font-headline">Nuevos Paquetes de Datos</h2>
          <p className="text-muted-foreground text-center mb-8">
            Amplía tu conjunto de herramientas creativas con nuestros últimos paquetes premium.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {officialStorePacks.map(pack => (
              <Link href="/store" key={pack.name}>
                <Card className="h-full hover:border-primary transition-colors flex flex-col sm:flex-row items-center overflow-hidden">
                    <img src={pack.coverImage} alt={pack.name} className="w-full sm:w-1/3 h-48 sm:h-full object-cover" data-ai-hint="fantasy art" />
                    <div className="p-6 flex-1">
                        <Badge variant="premium" className="mb-2">Premium</Badge>
                        <h3 className="text-xl font-bold mb-2">{pack.name.replace(/([A-Z])/g, ' $1').trim()}</h3>
                        <p className="text-sm text-muted-foreground">Desbloquea un nuevo conjunto de opciones de personajes exclusivas, desde armaduras góticas hasta trajes ciberpunk.</p>
                    </div>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

       {/* Features Section */}
      <section className="py-20 bg-muted/20">
        <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-12 font-headline">Todo lo que necesitas para crear</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex flex-col items-center">
                <div className="p-4 bg-primary/10 rounded-full mb-4">
                    <Layers className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-2">Personalización Profunda</h3>
                <p className="text-muted-foreground">
                Ajusta cada detalle de tu personaje con una extensa biblioteca de opciones y paquetes de datos.
                </p>
            </div>
            <div className="flex flex-col items-center">
                <div className="p-4 bg-primary/10 rounded-full mb-4">
                    <BookOpen className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-2">Narración con IA</h3>
                <p className="text-muted-foreground">
                Genera ricas historias de fondo y biografías para tus personajes con un solo clic.
                </p>
            </div>
            <div className="flex flex-col items-center">
                <div className="p-4 bg-primary/10 rounded-full mb-4">
                    <Users className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-2">Impulsado por la Comunidad</h3>
                <p className="text-muted-foreground">
                Comparte tus creaciones con la comunidad e inspírate con lo que otros han hecho.
                </p>
            </div>
            </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t">
        <div className="container mx-auto px-4 text-center text-muted-foreground text-sm">
          <p>&copy; {new Date().getFullYear()} Character Engine. Todos los derechos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
