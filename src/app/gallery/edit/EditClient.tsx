
'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import type { Preset } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Save, Plus } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { useI18n } from '@/lib/i18n.tsx';

const PRESETS_STORAGE_KEY = 'character_presets';

function EditClient() {
    const { t } = useI18n();
    const { toast } = useToast();
    const searchParams = useSearchParams();
    const router = useRouter();

    const [presets, setPresets] = useState<Preset[]>([]);
    const [character, setCharacter] = useState<Preset | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    
    // States for editing
    const [name, setName] = useState('');
    const [story, setStory] = useState('');
        
    useEffect(() => {
        try {
            const storedPresets = localStorage.getItem(PRESETS_STORAGE_KEY);
            const loadedPresets = storedPresets ? JSON.parse(storedPresets) : [];
            setPresets(loadedPresets);

            const characterName = searchParams.get('character');
            if (characterName) {
                const foundCharacter = loadedPresets.find((p: Preset) => p.name === decodeURIComponent(characterName));
                if (foundCharacter) {
                    setCharacter(foundCharacter);
                    setName(foundCharacter.name);
                    setStory(foundCharacter.story || '');
                }
            }
        } catch (error) {
            console.error("Failed to load presets from localStorage", error);
            toast({ title: t('error'), description: t('toastLoadError'), variant: 'destructive' });
        } finally {
            setIsLoading(false);
        }
    }, [searchParams, toast, t]);


    const handleSaveChanges = () => {
        if (!character || !name.trim()) {
            toast({ title: t('error'), description: t('toastNameCharacterError'), variant: 'destructive' });
            return;
        }

        const updatedCharacterData: Preset = { ...character, name: name.trim(), story };
        
        const updatedPresets = presets.map(p => 
            p.name === character.name ? updatedCharacterData : p
        );
        
        localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(updatedPresets));
        toast({ title: t('toastCharacterUpdated'), description: t('toastCharacterUpdatedDesc', { name: name }) });
        router.push('/gallery');
    };
    
    const handleLoadInCreator = () => {
        if (!character) return;
        router.push(`/creator?load=${encodeURIComponent(character.name)}`);
    }

    if (isLoading) {
        return (
            <div className="container mx-auto max-w-2xl p-4 space-y-4">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-10 w-full" />
                <div className="space-y-4 mt-4">
                    <Skeleton className="h-6 w-32" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-6 w-32" />
                    <Skeleton className="h-40 w-full" />
                </div>
            </div>
        );
    }

    if (!character) {
        return (
            <div className="container mx-auto max-w-2xl p-4 text-center">
                <h1 className="text-xl uppercase mb-4">{t('characterNotFound')}</h1>
                <p className="text-muted-foreground mb-4">{t('characterNotFoundDesc')}</p>

                <Link href="/gallery">
                    <Button>{t('backToGallery')}</Button>
                </Link>
            </div>
        );
    }

    return (
        <main className="bg-background text-foreground min-h-screen font-body">
            <div className="container mx-auto max-w-2xl p-4">
                <header className="flex items-center justify-start py-2 shrink-0 mb-4">
                    <Link href="/gallery" passHref>
                      <Button variant="ghost" size="icon" className="mr-2"><ArrowLeft/></Button>
                    </Link>
                    <div>
                        <h1 className="text-lg uppercase">{t('editCharacter', { name: character.name })}</h1>
                        <p className="text-xs text-muted-foreground">{t('editCharacterDesc')}</p>
                    </div>
                </header>

                <div className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-xs uppercase text-muted-foreground">{t('characterName')}</label>
                        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder={t('characterName')} />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs uppercase text-muted-foreground">{t('story')}</label>
                        <Textarea 
                            value={story}
                            onChange={(e) => setStory(e.target.value)}
                            placeholder={t('storyPlaceholder')}
                            rows={8}
                        />
                    </div>
                    <div className="space-y-2">
                         <label className="text-xs uppercase text-muted-foreground">{t('baseCharacter')}</label>
                         <p className="text-xs text-muted-foreground pb-2">{t('baseCharacterDesc')}</p>
                         <Button variant="outline" className="w-full" onClick={handleLoadInCreator}>
                            <Plus className="mr-2 h-4 w-4"/> {t('editBaseCharacter')}
                        </Button>
                    </div>
                    
                    <div className="flex flex-col gap-2 pt-4">
                        <Button onClick={handleSaveChanges}>
                            <Save className="mr-2 h-4 w-4"/> {t('saveChanges')}
                        </Button>
                        <Button variant="outline" onClick={() => router.push('/gallery')}>{t('cancel')}</Button>
                    </div>
                </div>
            </div>
        </main>
    );
}

export default function EditPageSuspenseWrapper() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <EditClient />
        </Suspense>
    );
}
