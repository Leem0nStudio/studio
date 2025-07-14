
'use client';

import { useState, useEffect } from 'react';
import type { Preset } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { ArrowLeft, Trash2, ImageIcon } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

const PRESETS_STORAGE_KEY = 'character_presets';

export default function GalleryClient() {
  const { toast } = useToast();
  const [presets, setPresets] = useState<Preset[]>([]);
  const router = useRouter();

  useEffect(() => {
    try {
      const storedPacks = localStorage.getItem(PRESETS_STORAGE_KEY);
      if (storedPacks) {
        setPresets(JSON.parse(storedPacks));
      }
    } catch (error) {
      console.error("Failed to load presets from localStorage", error);
      toast({ title: "Error", description: "Could not load characters from your browser.", variant: "destructive" });
      setPresets([]);
    }
  }, [toast]);

  const handleDeletePreset = (packNameToDelete: string) => {
    const updatedPacks = presets.filter(p => p.name !== packNameToDelete);
    localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(updatedPacks));
    setPresets(updatedPacks);
    toast({ title: 'Deleted!', description: `Character "${packNameToDelete}" was deleted.`});
  };

  const handleLoadCharacter = (preset: Preset) => {
    // This is a bit of a trick. We can't pass the object directly through navigation.
    // So we tell the home page to load it by setting it as the "active" one.
    // A more robust solution might use a global state manager (Zustand, Redux).
    localStorage.setItem('active_character_to_load', preset.name);
    router.push('/');
  }

  return (
    <div className="container mx-auto max-w-6xl p-4 font-body">
      <div className="flex items-center mb-4">
        <Link href="/" passHref>
          <Button variant="ghost" size="icon" className="mr-2">
            <ArrowLeft />
          </Button>
        </Link>
        <h1 className="text-2xl uppercase">Character Gallery</h1>
      </div>

      {presets.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {presets.map(preset => (
            <Card key={preset.name} className="border-4 border-black flex flex-col">
              <CardHeader>
                <CardTitle>{preset.name}</CardTitle>
                <CardDescription className="text-xs pt-2 line-clamp-2">{preset.story || 'No story generated yet.'}</CardDescription>
              </CardHeader>
              <CardContent className="flex-grow flex items-center justify-center">
                {preset.image ? (
                  <Image src={preset.image} alt={preset.name} width={250} height={250} className="object-contain max-h-[250px] w-auto"/>
                ) : (
                  <div className="text-center text-muted-foreground text-sm p-8">
                     <ImageIcon className="mx-auto mb-2 h-10 w-10"/>
                     <p>No Image</p>
                  </div>
                )}
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="destructive" size="sm" onClick={() => handleDeletePreset(preset.name)}>
                  <Trash2 className="h-4 w-4 mr-1"/> Delete
                </Button>
                <Link href={`/?load=${encodeURIComponent(preset.name)}`}>
                    <Button size="sm">
                        Load
                    </Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 border-4 border-dashed border-black">
          <h2 className="text-xl uppercase">No Characters Found</h2>
          <p className="text-muted-foreground mt-2">You haven&apos;t saved any characters yet.</p>
          <Link href="/" passHref>
            <Button className="mt-4">Create a Character</Button>
          </Link>
        </div>
      )}
    </div>
  );
}
