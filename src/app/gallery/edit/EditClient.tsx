
'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import type { Preset, CharacterImage } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Save, Plus, Upload, Trash2, Wand2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { useI18n } from '@/lib/i18n.tsx';
import Image from 'next/image';

const PRESETS_STORAGE_KEY = 'character_presets';

function EditClient() {
    const { t } = useI18n();
    const { toast } = useToast();
    const searchParams = useSearchParams();
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [presets, setPresets] = useState<Preset[]>([]);
    const [character, setCharacter] = useState<Preset | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    
    // States for editing
    const [name, setName] = useState('');
    const [story, setStory] = useState('');
    const [images, setImages] = useState<CharacterImage[]>([]);
        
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
                    setImages(foundCharacter.images || []);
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

        const updatedCharacterData: Preset = { ...character, name: name.trim(), story, images };
        
        const updatedPresets = presets.map(p => 
            p.name === character.name ? updatedCharacterData : p
        );
        
        localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(updatedPresets));
        toast({ title: t('toastCharacterUpdated'), description: t('toastCharacterUpdatedDesc', { name: name }) });
        router.push('/gallery');
    };
    
    const handleLoadInCreator = (imageIndex?: number) => {
        if (!character) return;
        let url = `/creator?load=${encodeURIComponent(character.name)}`;
        if (typeof imageIndex === 'number') {
            url += `&imageIndex=${imageIndex}`;
        }
        router.push(url);
    }
    
    const triggerFileSelect = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const newUrl = e.target?.result as string;
                if (!character) return;

                const newImage: CharacterImage = {
                    url: newUrl,
                    config: character.baseConfig,
                    seed: '',
                }

                // If the only image is a placeholder, replace it. Otherwise, add the new one.
                const isPlaceholder = images.length === 1 && images[0].url.includes('placehold.co');
                if(isPlaceholder){
                    setImages([newImage]);
                } else {
                    setImages(prev => [...prev, newImage]);
                }
                toast({ title: t('toastImageAdded') });
            };
            reader.onerror = () => {
                toast({ title: t('error'), description: t('toastFileReadError'), variant: 'destructive' });
            }
            reader.readAsDataURL(file);
        }
        event.target.value = '';
    };

    const handleDeleteImage = (url: string) => {
        setImages(prev => prev.filter(img => img.url !== url));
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
                         <Button variant="outline" className="w-full" onClick={() => handleLoadInCreator()}>
                            <Wand2 className="mr-2 h-4 w-4"/> {t('editBaseCharacter')}
                        </Button>
                    </div>
                    
                    <div className="space-y-2">
                        <label className="text-xs uppercase text-muted-foreground">{t('characterImages')}</label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {images.map((image, index) => (
                                <div key={image.url} className="relative group aspect-square border-2 border-border p-1">
                                    <Image src={image.url} alt={`Image ${index + 1}`} layout="fill" className="object-contain" />
                                    <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 p-1">
                                        <Button size="sm" className="w-full text-xs" onClick={() => handleLoadInCreator(index)}>
                                            <Wand2 className="h-4 w-4 mr-1"/>{t('editImagePrompt')}
                                        </Button>
                                        <Button size="sm" variant="destructive" className="w-full text-xs" onClick={() => handleDeleteImage(image.url)}>
                                            <Trash2 className="h-4 w-4 mr-1"/>{t('delete')}
                                        </Button>
                                    </div>
                                </div>
                            ))}
                             <div 
                                className="aspect-square border-2 border-dashed border-border flex items-center justify-center cursor-pointer hover:bg-muted"
                                onClick={triggerFileSelect}
                            >
                                <div className="text-center">
                                    <Upload className="h-6 w-6 mx-auto text-muted-foreground"/>
                                    <p className="text-xs text-muted-foreground mt-1">{t('addImage')}</p>
                                </div>
                            </div>
                        </div>
                        <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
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
