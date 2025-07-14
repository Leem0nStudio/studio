
'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { ArrowLeft, Upload, Trash2, Save, Wand2, Loader, KeyRound, Eye, EyeOff } from 'lucide-react';
import type { DataPack } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { formatYaml } from '@/ai/flows/format-yaml-flow';

const DATAPACKS_STORAGE_KEY = 'character_datapacks';
const API_KEY_STORAGE_KEY = 'google_api_key';

function ApiKeyManager() {
  const { toast } = useToast();
  const [apiKey, setApiKey] = useState('');
  const [isKeyVisible, setIsKeyVisible] = useState(false);

  useEffect(() => {
    const storedKey = localStorage.getItem(API_KEY_STORAGE_KEY);
    if (storedKey) {
      setApiKey(storedKey);
    }
  }, []);

  const handleSaveKey = () => {
    if (!apiKey.trim()) {
      toast({ title: 'Error', description: 'API Key cannot be empty.', variant: 'destructive' });
      return;
    }
    localStorage.setItem(API_KEY_STORAGE_KEY, apiKey);
    toast({ title: 'Success!', description: 'API Key has been saved.' });
  };

  const handleDeleteKey = () => {
    localStorage.removeItem(API_KEY_STORAGE_KEY);
    setApiKey('');
    toast({ title: 'Deleted!', description: 'API Key has been removed.' });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>API Key Management</CardTitle>
        <CardDescription>
          Manage your Google AI API key. It will be stored securely in your browser.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative">
          <Input 
            type={isKeyVisible ? 'text' : 'password'}
            placeholder="Enter your Google AI API key..."
            value={apiKey}
            onChange={e => setApiKey(e.target.value)}
            className="pr-10"
          />
          <Button 
            variant="ghost" 
            size="icon" 
            className="absolute top-1/2 right-2 -translate-y-1/2 h-7 w-7"
            onClick={() => setIsKeyVisible(!isKeyVisible)}
          >
            {isKeyVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </Button>
        </div>
      </CardContent>
      <CardFooter className="flex gap-2">
        <Button onClick={handleSaveKey} className="flex-1">
          <Save className="mr-2 h-4 w-4" />
          Save Key
        </Button>
        <Button onClick={handleDeleteKey} variant="destructive" className="flex-1">
          <Trash2 className="mr-2 h-4 w-4" />
          Delete Key
        </Button>
      </CardFooter>
    </Card>
  );
}


export default function SettingsClient() {
  const { toast } = useToast();
  const [dataPacks, setDataPacks] = useState<DataPack[]>([]);
  const [newPackContent, setNewPackContent] = useState('');
  const [newPackName, setNewPackName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isFormatting, setIsFormatting] = useState(false);
  const [apiKey, setApiKey] = useState<string | undefined>(undefined);

  useEffect(() => {
    try {
      const storedPacks = localStorage.getItem(DATAPACKS_STORAGE_KEY);
      if (storedPacks) {
        setDataPacks(JSON.parse(storedPacks));
      }
      setApiKey(localStorage.getItem(API_KEY_STORAGE_KEY) || undefined);
    } catch (error) {
      console.error("Failed to load data packs from localStorage", error);
      setDataPacks([]);
    }
  }, []);

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      setNewPackContent(text);
      setNewPackName(file.name.replace(/\.(yaml|txt)$/i, '')); // Suggest a name from filename
      toast({ title: 'File Loaded!', description: 'Content loaded. Name your pack and save it.' });
    };
    reader.onerror = () => {
        toast({ title: 'Error!', description: 'Failed to read the file.', variant: 'destructive' });
    }
    reader.readAsText(file);
    event.target.value = ''; // Reset file input
  };
  
  const handleSaveDataPack = () => {
    if (!newPackName.trim() || !newPackContent.trim()) {
      toast({ title: 'Error', description: 'Pack name and content cannot be empty.', variant: 'destructive'});
      return;
    }
    if (dataPacks.some(p => p.name === newPackName.trim())) {
      toast({ title: 'Error', description: 'A data pack with this name already exists.', variant: 'destructive'});
      return;
    }

    setIsSaving(true);
    const newPack: DataPack = {
      name: newPackName.trim(),
      yamlContent: newPackContent,
    };
    const updatedPacks = [...dataPacks, newPack];
    localStorage.setItem(DATAPACKS_STORAGE_KEY, JSON.stringify(updatedPacks));
    setDataPacks(updatedPacks);
    setIsSaving(false);
    setNewPackName('');
    setNewPackContent('');
    toast({ title: 'Success!', description: `Data pack "${newPack.name}" was saved.`});
  };

  const handleDeleteDataPack = (packNameToDelete: string) => {
    const updatedPacks = dataPacks.filter(p => p.name !== packNameToDelete);
    localStorage.setItem(DATAPACKS_STORAGE_KEY, JSON.stringify(updatedPacks));
    setDataPacks(updatedPacks);
    toast({ title: 'Deleted!', description: `Data pack "${packNameToDelete}" was deleted.`});
  }
  
  const handleFormatYaml = async () => {
    if (!newPackContent.trim()) {
      toast({ title: 'Nothing to format', description: 'Please paste or import some content first.', variant: 'destructive'});
      return;
    }
    setIsFormatting(true);
    try {
      const result = await formatYaml({ text: newPackContent, apiKey });
      setNewPackContent(result.formattedYaml);
      toast({ title: 'Content Formatted!', description: 'The AI has structured the content as YAML.' });
    } catch (error) {
      console.error('Failed to format YAML:', error);
      toast({ title: 'Formatting Error', description: 'Could not format the content at this time.', variant: 'destructive'});
    } finally {
      setIsFormatting(false);
    }
  };


  return (
    <div className="container mx-auto max-w-4xl p-4 font-body">
      <div className="flex items-center mb-4">
        <Link href="/" passHref>
          <Button variant="ghost" size="icon" className="mr-2">
            <ArrowLeft />
          </Button>
        </Link>
        <h1 className="text-2xl uppercase">Settings</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <ApiKeyManager />

        <Card>
          <CardHeader>
            <CardTitle>Existing Data Packs</CardTitle>
            <CardDescription>
              Manage your locally stored data packs.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 max-h-[60vh] overflow-y-auto">
            {dataPacks.length > 0 ? (
              dataPacks.map(pack => (
                <div key={pack.name} className="flex items-center justify-between p-2 border-2 border-border/50 rounded bg-card">
                   <span className="text-sm font-semibold truncate pr-2">{pack.name}</span>
                   <div className="flex items-center gap-1">
                     <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="sm">View</Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Viewing: {pack.name}</DialogTitle>
                        </DialogHeader>
                        <Textarea readOnly value={pack.yamlContent} rows={15} className="!text-xs font-mono"/>
                      </DialogContent>
                     </Dialog>
                     <Button variant="destructive" size="icon" className="h-8 w-8" onClick={() => handleDeleteDataPack(pack.name)}>
                       <Trash2 className="h-4 w-4"/>
                     </Button>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">No data packs imported yet.</p>
            )}
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Create New Data Pack</CardTitle>
            <CardDescription>
              Import a file, paste content, and use the AI formatter to structure it correctly.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button onClick={triggerFileSelect} variant="outline" className="w-full">
              <Upload className="mr-2 h-4 w-4" />
              Import from File
            </Button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileImport}
              className="hidden"
              accept=".yaml,.txt"
            />
            <Input 
              placeholder="Enter pack name..."
              value={newPackName}
              onChange={e => setNewPackName(e.target.value)}
            />
             <div className="relative">
              <Textarea
                value={newPackContent}
                onChange={(e) => setNewPackContent(e.target.value)}
                rows={15}
                className="!text-xs font-mono bg-background p-4 pr-24"
                placeholder="Paste or type content here, then click Format..."
              />
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleFormatYaml} 
                disabled={isFormatting || !newPackContent}
                className="absolute top-2 right-2"
              >
                {isFormatting ? <Loader className="animate-spin h-4 w-4" /> : <Wand2 className="h-4 w-4 mr-1"/>}
                {isFormatting ? '' : 'Format'}
              </Button>
            </div>
          </CardContent>
          <CardFooter>
             <Button onClick={handleSaveDataPack} disabled={isSaving || !newPackName || !newPackContent} className="w-full">
              <Save className="mr-2 h-4 w-4" />
              {isSaving ? 'Saving...' : 'Save New Data Pack'}
            </Button>
          </CardFooter>
        </Card>

      </div>
    </div>
  );
}
