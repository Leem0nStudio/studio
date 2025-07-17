
'use client';

import { useState, useEffect, useRef } from 'react';
import type { Preset, CharacterImage, GenerationParameters } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Save, Upload, Trash2, Wand2, Loader, Award, FileJson, Copy, MoreHorizontal, Import } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { useI18n } from '@/lib/i18n.tsx';
import { useCharacterPresets } from '@/hooks/useCharacterPresets';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import { improvePrompt } from '@/ai/flows/improve-prompt';
import { useProStatus } from '@/hooks/useProStatus';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { analyzeImageParameters } from '@/ai/flows/analyze-image-parameters-flow';
import { getCivitaiData } from '@/ai/flows/civitai-data-flow';
import { Card, CardContent } from '@/components/ui/card';
import { resolvePrompt } from '@/lib/prompt-resolver';
import { Badge } from '@/components/ui/badge';
import { useApiKey } from '@/hooks/useApiKey';
import { CollectionManager } from '@/components/character/CollectionManager';
import { analyzeCharacterTags } from '@/ai/flows/analyze-character-tags-flow';
import { usePngMetadata } from '@/hooks/usePngMetadata';

function ParamsDetailDialog({ params, onOpenChange, t, onCopy }: { params: GenerationParameters | null, onOpenChange: (open: boolean) => void, t: (key: string, options?: any) => string, onCopy: (text: string) => void }) {
    if (!params) return null;
    return (
        <Dialog open={!!params} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>{t('generationDetails', { _default: 'Generation Details'})}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-4 -mr-4">
                    {params.prompt && (
                        <div className="space-y-1">
                            <div className="flex items-center justify-between">
                                <h4 className="text-sm font-semibold">{t('prompt', { _default: 'Prompt'})}</h4>
                                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onCopy(params.prompt!)}>
                                    <Copy className="h-4 w-4"/>
                                </Button>
                            </div>
                            <p className="text-xs p-2 bg-muted rounded whitespace-pre-wrap">{params.prompt}</p>
                        </div>
                    )}
                    {params.negativePrompt && (
                        <div className="space-y-1">
                            <div className="flex items-center justify-between">
                                <h4 className="text-sm font-semibold">{t('negativePrompt', { _default: 'Negative Prompt'})}</h4>
                                 <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onCopy(params.negativePrompt!)}>
                                    <Copy className="h-4 w-4"/>
                                </Button>
                            </div>
                            <p className="text-xs p-2 bg-muted rounded whitespace-pre-wrap">{params.negativePrompt}</p>
                        </div>
                    )}
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pt-2">
                        {params.seed && <div className="text-xs"><strong className="block text-muted-foreground">Seed</strong> {params.seed}</div>}
                        {params.sampler && <div className="text-xs"><strong className="block text-muted-foreground">Sampler</strong> {params.sampler}</div>}
                        {params.cfgScale && <div className="text-xs"><strong className="block text-muted-foreground">CFG Scale</strong> {params.cfgScale}</div>}
                        {params.steps && <div className="text-xs"><strong className="block text-muted-foreground">Steps</strong> {params.steps}</div>}
                        {params.clipSkip && <div className="text-xs"><strong className="block text-muted-foreground">Clip Skip</strong> {params.clipSkip}</div>}
                    </div>
                     {(params.baseModel || (params.loras && params.loras.length > 0)) && (
                        <div className="space-y-2 pt-2">
                            {params.baseModel && <div className="text-xs"><strong className="block text-muted-foreground">Base Model</strong> {params.baseModel}</div>}
                            {params.loras && params.loras.length > 0 && (
                                <div className="space-y-1">
                                    <strong className="block text-muted-foreground text-xs">LoRAs / Embeddings</strong>
                                    <div className="flex flex-wrap gap-1">
                                        {params.loras.map(lora => <Badge key={lora} variant="secondary">{lora}</Badge>)}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant="outline">{t('close')}</Button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function GenerationParamsDisplay({ params, onCopy, onViewDetails }: { params: GenerationParameters, onCopy: (text: string) => void, onViewDetails: () => void }) {
    const hasDisplayableParams = params.prompt || params.seed || params.sampler || params.cfgScale || params.steps;
    if (!hasDisplayableParams) {
        return null;
    }
    
    return (
        <Card className="mt-2 text-xs text-muted-foreground relative">
            <Button variant="ghost" size="icon" className="absolute top-0 right-0 h-7 w-7" onClick={onViewDetails}>
                <MoreHorizontal className="h-4 w-4"/>
            </Button>
            <CardContent className="p-2 space-y-2">
                {params.prompt && (
                    <div className="space-y-1 pr-8">
                         <div className="flex items-start justify-between">
                            <strong className="text-foreground shrink-0 mr-2">Prompt:</strong>
                             <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0" onClick={() => onCopy(params.prompt!)}>
                                <Copy className="h-3 w-3"/>
                            </Button>
                        </div>
                        <p className="line-clamp-2 leading-snug">{params.prompt}</p>
                    </div>
                )}
                 <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                    {params.seed && <div><strong className="text-foreground">Seed:</strong> {params.seed}</div>}
                    {params.sampler && <div><strong className="text-foreground">Sampler:</strong> {params.sampler}</div>}
                    {params.cfgScale && <div><strong className="text-foreground">CFG:</strong> {params.cfgScale}</div>}
                    {params.steps && <div><strong className="text-foreground">Steps:</strong> {params.steps}</div>}
                </div>
            </CardContent>
        </Card>
    );
}

interface PromptConflictInfo {
    imageIndex: number;
    currentPrompt: string;
    importedPrompt: string;
    importedParams: GenerationParameters;
}


export default function EditClient() {
    const { t } = useI18n();
    const { toast } = useToast();
    const searchParams = useSearchParams();
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const { presets, loading, updatePreset } = useCharacterPresets();
    const [character, setCharacter] = useState<Preset | null>(null);
    const { isPro } = useProStatus();
    const { apiKey, isLoaded: isApiKeyLoaded } = useApiKey();
    const { extractPngParameters } = usePngMetadata();
    
    // States for editing
    const [name, setName] = useState('');
    const [story, setStory] = useState('');
    const [collection, setCollection] = useState('');
    const [images, setImages] = useState<CharacterImage[]>([]);
    const [detailParams, setDetailParams] = useState<GenerationParameters | null>(null);

    // State for the prompt editing dialog
    const [isPromptDialogOpen, setIsPromptDialogOpen] = useState(false);
    const [editingImageIndex, setEditingImageIndex] = useState<number | null>(null);
    const [editingPrompt, setEditingPrompt] = useState('');
    const [isImproving, setIsImproving] = useState(false);

    // State for the parameter import dialog
    const [isParamTextDialogOpen, setIsParamTextDialogOpen] = useState(false);
    const [paramImportText, setParamImportText] = useState('');
    const [isImportingText, setIsImportingText] = useState(false);

    // State for Civitai URL import
    const [isCivitaiDialogOpen, setIsCivitaiDialogOpen] = useState(false);
    const [civitaiUrl, setCivitaiUrl] = useState('');
    const [isImportingCivitai, setIsImportingCivitai] = useState(false);

    // State for prompt conflict resolution
    const [promptConflict, setPromptConflict] = useState<PromptConflictInfo | null>(null);

    // Effect to clear conflict state if the dialog is closed
    useEffect(() => {
        if (!promptConflict) return;
        const dialog = document.getElementById('prompt-conflict-dialog');
        const observer = new MutationObserver(() => {
            if (!dialog || dialog.getAttribute('data-state') === 'closed') {
                setPromptConflict(null);
            }
        });
        if (dialog) observer.observe(dialog, { attributes: true, attributeFilter: ['data-state'] });
        return () => observer.disconnect();
    }, [promptConflict]);
        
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
        if (!apiKey) {
            toast({ title: t('error'), description: t('toastApiKeyMissing'), variant: 'destructive' });
            return;
        }

        const analyzedImages = await Promise.all(
            images.map(async (image) => {
                const { isNsfw } = await analyzeCharacterTags({characterConfig: image.config, apiKey});
                return { ...image, isNsfw };
            })
        );

        const updatedCharacterData: Preset = { 
            ...character, 
            name: name.trim(), 
            story, 
            images: analyzedImages, 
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
        if (!file) return;

        event.target.value = '';

        if (!character) return;
        
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onerror = () => {
             toast({ title: t('error'), description: t('toastFileReadError'), variant: 'destructive' });
        }
        reader.onload = async (e) => {
            const newUrl = e.target?.result as string;
            
            let generationParams: GenerationParameters = { prompt: resolvePrompt(character.baseConfig) };
            
            try {
                const metadataText = await extractPngParameters(file);
                if (metadataText && apiKey) {
                    const parsedParams = await analyzeImageParameters({ text: metadataText, apiKey });
                    generationParams = { ...generationParams, ...parsedParams };
                    toast({ title: 'Metadata Extracted!', description: 'Generation parameters were found and imported.' });
                }
            } catch (error) {
                console.warn('Could not extract or parse PNG metadata:', error);
            }

            const newImage: CharacterImage = {
                url: newUrl,
                config: character.baseConfig,
                seed: generationParams.seed || '',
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

    const openPromptEditor = (index: number) => {
        setEditingImageIndex(index);
        const image = images[index];
        const promptToEdit = image?.generationParams?.prompt || resolvePrompt(image.config);
        setEditingPrompt(promptToEdit);
        setIsPromptDialogOpen(true);
    };

    const handleImprovePrompt = async () => {
        if (!apiKey) {
            toast({ title: t('error'), description: t('toastApiKeyMissing'), variant: 'destructive' });
            return;
        }
        if (!isPro) {
            toast({ title: t('proFeature'), description: t('proFeatureDesc'), variant: 'destructive' });
            return;
        }
        setIsImproving(true);
        try {
            const result = await improvePrompt({ prompt: editingPrompt, apiKey });
            if (result.refinedPrompt?.trim()) {
                setEditingPrompt(result.refinedPrompt);
                toast({ title: t('toastPromptImproved'), description: t('toastPromptImprovedDesc') });
            } else {
                toast({ title: t('error'), description: t('toastPromptImproveError'), variant: 'destructive' });
            }
        } catch (error) {
            console.error("Failed to improve prompt:", error);
            toast({ title: t('error'), description: t('toastPromptImproveError'), variant: 'destructive' });
        } finally {
            setIsImproving(false);
        }
    };

    const handleSavePrompt = () => {
        if (editingImageIndex === null) return;
        updateImageParams(editingImageIndex, { prompt: editingPrompt });
        toast({ title: "Prompt Updated", description: "The prompt for this image has been updated. Save changes to persist." });
        setIsPromptDialogOpen(false);
        setEditingImageIndex(null);
    };

    const openParamImporter = (index: number) => {
        setEditingImageIndex(index);
        setParamImportText('');
        setIsParamTextDialogOpen(true);
    };

    const handleImportFromText = async () => {
        if (editingImageIndex === null || !paramImportText.trim() || !apiKey) {
            toast({ title: t('error'), description: 'Please paste the generation parameters text.', variant: 'destructive' });
            return;
        }

        setIsImportingText(true);
        try {
            const params = await analyzeImageParameters({ text: paramImportText, apiKey });
            processImportedParams(editingImageIndex, params);
            setIsParamTextDialogOpen(false);
        } catch (error) {
            console.error('Failed to import from text:', error);
            toast({ title: t('error'), description: (error as Error).message || 'Could not parse the provided text.', variant: 'destructive' });
        } finally {
            setIsImportingText(false);
        }
    };
    
    const openCivitaiImporter = (index: number) => {
        setEditingImageIndex(index);
        setCivitaiUrl('');
        setIsCivitaiDialogOpen(true);
    };

    const handleImportFromCivitai = async () => {
        if (editingImageIndex === null || !civitaiUrl.trim()) return;

        setIsImportingCivitai(true);
        try {
            const params = await getCivitaiData({ url: civitaiUrl });
            if (params) {
                processImportedParams(editingImageIndex, params);
                setIsCivitaiDialogOpen(false);
            } else {
                throw new Error("Could not retrieve data from Civitai URL.");
            }
        } catch (error) {
            console.error('Failed to import from Civitai:', error);
            toast({ title: t('error'), description: (error as Error).message, variant: 'destructive' });
        } finally {
            setIsImportingCivitai(false);
        }
    };

    const processImportedParams = (imageIndex: number, importedParams: GenerationParameters) => {
        const currentImage = images[imageIndex];
        const currentPrompt = currentImage?.generationParams?.prompt || resolvePrompt(currentImage.config);

        if (importedParams.prompt && importedParams.prompt.trim() !== currentPrompt.trim()) {
            setPromptConflict({
                imageIndex,
                currentPrompt,
                importedPrompt: importedParams.prompt,
                importedParams,
            });
        } else {
            // No conflict, just update
            updateImageParams(imageIndex, importedParams);
            toast({ title: 'Import Successful', description: 'Generation parameters have been imported.' });
        }
    };

    const handleConflictResolution = (resolution: 'keep' | 'import') => {
        if (!promptConflict) return;
        
        let paramsToUpdate = { ...promptConflict.importedParams };
        if (resolution === 'keep') {
            paramsToUpdate.prompt = promptConflict.currentPrompt;
        }
        
        updateImageParams(promptConflict.imageIndex, paramsToUpdate);
        toast({ title: 'Import Successful', description: `Generation parameters imported. Prompt has been ${resolution === 'keep' ? 'kept' : 'updated'}.` });
        setPromptConflict(null);
    };
    
    const updateImageParams = (index: number, params: Partial<GenerationParameters>) => {
        setImages(currentImages => {
            const newImages = [...currentImages];
            const imageToUpdate = { ...newImages[index] };
            imageToUpdate.generationParams = { ...imageToUpdate.generationParams, ...params };

            if (params.seed) {
                imageToUpdate.seed = String(params.seed);
            }
            newImages[index] = imageToUpdate;
            return newImages;
        });
    };

    const handleCopyText = (text: string) => {
        navigator.clipboard.writeText(text);
        toast({ title: t('toastCopied') });
    };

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
                <h1 className="text-xl uppercase mb-4">{t('characterNotFound')}</h1>
                <p className="text-muted-foreground mb-4">{t('characterNotFoundDesc')}</p>

                <Link href="/gallery">
                    <Button>{t('backToGallery')}</Button>
                </Link>
            </div>
        );
    }

    const ImproveButton = () => {
        const button = (
            <Button onClick={handleImprovePrompt} disabled={isImproving || !isPro} className="w-full">
                {isImproving ? <Loader className="animate-spin mr-2 h-4 w-4" /> : <Wand2 className="mr-2 h-4 w-4" />}
                {isImproving ? t('improving') : t('improveWithAi')}
            </Button>
        );

        if (isPro) {
            return button;
        }

        return (
            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger asChild><div className="w-full">{button}</div></TooltipTrigger>
                    <TooltipContent>
                        <p className="flex items-center gap-2"><Award className="h-4 w-4 text-primary" /> {t('proFeature')}</p>
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
        );
    }

    return (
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
                                <div className="relative group aspect-square border-2 border-border p-1">
                                    <img src={image.url} alt={`Image ${index + 1}`} className="object-contain w-full h-full" />
                                    <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 p-1">
                                        <Button size="sm" className="w-full text-xs" onClick={() => openPromptEditor(index)}>
                                            <Wand2 className="h-4 w-4 mr-1"/>{t('editImagePrompt')}
                                        </Button>
                                         <Dialog>
                                            <DialogTrigger asChild>
                                                <Button size="sm" className="w-full text-xs" onClick={() => openCivitaiImporter(index)}>
                                                    <Import className="h-4 w-4 mr-1"/>Civitai
                                                </Button>
                                            </DialogTrigger>
                                        </Dialog>
                                        <Button size="sm" className="w-full text-xs" onClick={() => openParamImporter(index)}>
                                            <FileJson className="h-4 w-4 mr-1"/>Import Params
                                        </Button>
                                        <Button size="sm" variant="destructive" className="w-full text-xs" onClick={() => handleDeleteImage(image.url)}>
                                            <Trash2 className="h-4 w-4 mr-1"/>{t('delete')}
                                        </Button>
                                    </div>
                                </div>
                                {image.generationParams && <GenerationParamsDisplay params={image.generationParams} onCopy={handleCopyText} onViewDetails={() => setDetailParams(image.generationParams!)} />}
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
                    <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/png" />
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

            {/* Prompt Editor Dialog */}
            <Dialog open={isPromptDialogOpen} onOpenChange={setIsPromptDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{t('editImagePrompt')}</DialogTitle>
                        <DialogDescription>{t('characterPromptDesc')}</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <Textarea
                            value={editingPrompt}
                            onChange={(e) => setEditingPrompt(e.target.value)}
                            rows={8}
                            className="!text-sm"
                        />
                        <ImproveButton />
                    </div>
                    <DialogFooter>
                        <DialogClose asChild>
                             <Button variant="outline">{t('cancel')}</Button>
                        </DialogClose>
                        <Button onClick={handleSavePrompt}>{t('save')}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Parameter Importer (from Text) Dialog */}
             <Dialog open={isParamTextDialogOpen} onOpenChange={setIsParamTextDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Import Generation Parameters from Text</DialogTitle>
                        <DialogDescription>Paste the full generation parameters text from any source.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <Textarea
                            value={paramImportText}
                            onChange={(e) => setParamImportText(e.target.value)}
                            placeholder='e.g., "Positive prompt: 1girl, ..."'
                            className="!text-sm font-mono"
                            rows={8}
                        />
                        <Button onClick={handleImportFromText} disabled={isImportingText} className="w-full">
                            {isImportingText ? <Loader className="animate-spin mr-2 h-4 w-4" /> : <FileJson className="mr-2 h-4 w-4" />}
                            Import from Text
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

             {/* Parameter Importer (from Civitai URL) Dialog */}
             <Dialog open={isCivitaiDialogOpen} onOpenChange={setIsCivitaiDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Import Parameters from Civitai</DialogTitle>
                        <DialogDescription>Paste the full Civitai image page URL.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <Input
                            value={civitaiUrl}
                            onChange={(e) => setCivitaiUrl(e.target.value)}
                            placeholder="https://civitai.com/images/..."
                        />
                        <Button onClick={handleImportFromCivitai} disabled={isImportingCivitai} className="w-full">
                            {isImportingCivitai ? <Loader className="animate-spin mr-2 h-4 w-4" /> : <Import className="mr-2 h-4 w-4" />}
                            Import from Civitai
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

             {/* Parameter Detail Dialog */}
             <ParamsDetailDialog 
                params={detailParams} 
                onOpenChange={(open) => !open && setDetailParams(null)} 
                t={t}
                onCopy={handleCopyText}
             />

             {/* Prompt Conflict Dialog */}
            <Dialog open={!!promptConflict} onOpenChange={(open) => !open && setPromptConflict(null)}>
                <DialogContent id="prompt-conflict-dialog">
                    <DialogHeader>
                        <DialogTitle>Prompt Conflict Detected</DialogTitle>
                        <DialogDescription>The imported prompt is different from the current prompt. Choose which one to use.</DialogDescription>
                    </DialogHeader>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto">
                        <div className="space-y-2">
                            <h3 className="font-semibold text-sm">Current Prompt</h3>
                            <p className="text-xs p-2 bg-muted rounded whitespace-pre-wrap">{promptConflict?.currentPrompt}</p>
                        </div>
                         <div className="space-y-2">
                            <h3 className="font-semibold text-sm">Imported Prompt</h3>
                            <p className="text-xs p-2 bg-muted rounded whitespace-pre-wrap">{promptConflict?.importedPrompt}</p>
                        </div>
                    </div>
                    <DialogFooter className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <DialogClose asChild>
                            <Button variant="outline" onClick={() => setPromptConflict(null)}>Cancel</Button>
                        </DialogClose>
                        <Button onClick={() => handleConflictResolution('keep')}>Keep Current</Button>
                        <Button onClick={() => handleConflictResolution('import')}>Use Imported</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

    
