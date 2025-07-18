
'use client';

import { useState, useEffect, useRef } from 'react';
import type { Preset, CharacterImage, GenerationParameters } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Save, Upload, Trash2, Wand2, Loader } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { useI18n } from '@/lib/i18n.tsx';
import { useCharacterPresets } from '@/hooks/useCharacterPresets';
import { resolvePrompt } from '@/lib/prompt-resolver';
import { CollectionManager } from '@/components/character/CollectionManager';


export default function EditClient() {
    const { t } = useI18n();
    const { toast } = useToast();
    const searchParams = useSearchParams();
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const { presets, loading, updatePreset } = useCharacterPresets();
    const [character, setCharacter] = useState<Preset | null>(null);
    
    const [name, setName] = useState('');
    const [story, setStory] = useState('');
    const [collection, setCollection] = useState('');
    const [images, setImages] = useState<CharacterImage[]>([]);
        
    useEffect(() => {
        const characterId = searchParams.get('character');
        if (characterId && presets) {
            const foundCharacter = presets.find((p: Preset) => p.id === decodeURIComponent(characterId));
            if (foundCharacter) {
                setCharacter(foundCharacter);
                setName(foundCharacter.name);
                setStory(foundCharacter.story || '');
                setCollection(foundCharacter.collection || '');
                setImages(foundCharacter.images || []);
            }
        }
    }, [searchParams, presets]);

    const handleSaveChanges = async () => {
        if (!character || !name.trim()) {
            toast({ title: t('error'), description: t('toastNameCharacterError'), variant: 'destructive' });
            return;
        }

        const updatedCharacterData: Preset = { 
            ...character, 
            name: name.trim(), 
            story, 
            images, 
            collection: collection.trim() 
        };
        
        updatePreset(updatedCharacterData).then(() => {
            toast({ title: t('toastCharacterUpdated'), description: t('toastCharacterUpdatedDesc', { name: name }) });
            router.push('/gallery');
        });
    };
    
    const triggerFileSelect = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file || !character) return;

        event.target.value = '';
        
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onerror = () => {
             toast({ title: t('error'), description: t('toastFileReadError'), variant: 'destructive' });
        }
        reader.onload = async (e) => {
            const newUrl = e.target?.result as string;
            
            const generationParams: GenerationParameters = { prompt: resolvePrompt(character.baseConfig) };

            const newImage: CharacterImage = {
                url: newUrl,
                config: character.baseConfig,
                seed: String(Math.floor(Math.random() * 10000000)),
                generationParams: generationParams,
            };

            const isPlaceholder = images.length === 1 && images[0].url.includes('placehold.co');
            if (isPlaceholder) {
                setImages([newImage]);
            } else {
                setImages(prev => [...prev, newImage]);
            }
            toast({ title: t('toastImageAdded') });
        };
    };

    const handleDeleteImage = (url: string) => {
        setImages(prev => prev.filter(img => img.url !== url));
    }
    
    const handleLoadInCreator = (presetId: string, imageIndex: number) => {
        router.push(`/creator?load=${encodeURIComponent(presetId)}&imageIndex=${imageIndex}`);
    }

    if (loading) {
        return (
            <div className="container mx-auto max-w-2xl p-4 space-y-6">
                <div className="flex items-center gap-2">
                    <Skeleton className="h-10 w-10" />
                    <div className="space-y-2">
                        <Skeleton className="h-6 w-48" />
                        <Skeleton className="h-4 w-64" />
                    </div>
                </div>
                <div className="space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-10 w-full" />
                </div>
                <div className="space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-24 w-full" />
                </div>
                <div className="space-y-2">
                    <Skeleton className="h-10 w-full" />
                </div>
                <div className="space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <div className="grid grid-cols-3 gap-2">
                        <Skeleton className="aspect-square w-full" />
                        <Skeleton className="aspect-square w-full" />
                        <Skeleton className="aspect-square w-full" />
                    </div>
                </div>
                <div className="flex flex-col gap-2 pt-4">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                </div>
            </div>
        );
    }

    if (!character) {
        return (
            <div className="container mx-auto max-w-2xl p-4 text-center">
                <h1 className="text-xl font-headline uppercase mb-4">{t('characterNotFound')}</h1>
                <p className="text-muted-foreground mb-4">{t('characterNotFoundDesc')}</p>
                <Link href="/gallery">
                    <Button>{t('backToGallery')}</Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="container mx-auto max-w-2xl p-4">
            <header className="flex items-center justify-start py-2 shrink-0 mb-4">
                <Link href="/gallery" passHref>
                  <Button variant="ghost" size="icon" className="mr-2"><ArrowLeft/></Button>
                </Link>
                <div>
                    <h1 className="text-2xl font-headline uppercase">{t('editCharacter', { name: character.name })}</h1>
                    <p className="text-xs text-muted-foreground">{t('editCharacterDesc')}</p>
                </div>
            </header>

            <div className="space-y-6">
                <div className="space-y-2">
                    <label className="text-xs uppercase text-muted-foreground">{t('characterName')}</label>
                    <Input value={name} onChange={(e) => setName(e.target.value)} placeholder={t('characterName')} />
                </div>
                 <div className="space-y-2">
                    <label className="text-xs uppercase text-muted-foreground">{t('collection')}</label>
                    <CollectionManager currentCollection={collection} onCollectionChange={setCollection} t={t} />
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
                     <Link href={`/creator?load=${encodeURIComponent(character.id!)}`}>
                        <Button variant="outline" className="w-full">
                            <Wand2 className="mr-2 h-4 w-4"/> {t('editBaseCharacter')}
                        </Button>
                     </Link>
                </div>
                
                <div className="space-y-2">
                    <label className="text-xs uppercase text-muted-foreground">{t('characterImages')}</label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                        {images.map((image, index) => (
                            <div key={`${image.url}-${index}`} className="space-y-2">
                                <div className="relative group aspect-square border border-input p-1 rounded-md">
                                    <img src={image.url} alt={`Image ${index + 1}`} className="object-contain w-full h-full" />
                                    <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 p-1">
                                        <Button size="sm" className="w-full text-xs" onClick={() => handleLoadInCreator(character.id!, index)}>
                                            <Wand2 className="h-4 w-4 mr-1" /> {t('editImagePrompt')}
                                        </Button>
                                        <Button size="sm" variant="destructive" className="w-full text-xs" onClick={() => handleDeleteImage(image.url)}>
                                            <Trash2 className="h-4 w-4 mr-1"/>{t('delete')}
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        ))}
                         <div 
                            className="aspect-square border-2 border-dashed border-border flex items-center justify-center cursor-pointer hover:bg-muted rounded-md"
                            onClick={triggerFileSelect}
                        >
                            <div className="text-center">
                                <Upload className="h-6 w-6 mx-auto text-muted-foreground"/>
                                <p className="text-xs text-muted-foreground mt-1">{t('addImage')}</p>
                            </div>
                        </div>
                    </div>
                    <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/png,image/jpeg,image/webp" />
                </div>

                <div className="flex flex-col gap-2 pt-4">
                    <Button onClick={handleSaveChanges}>
                        <Save className="mr-2 h-4 w-4"/> {t('saveChanges')}
                    </Button>
                    <Link href="/gallery" passHref>
                       <Button variant="outline" className="w-full">{t('backToGallery')}</Button>
                    </Link>
                </div>
            </div>
        </div>
    );
}
