'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Preset } from '@/lib/types';
import { Dices, Save, FolderOpen, Upload, Download, Trash2, ChevronDown } from 'lucide-react';

interface ControlsPanelProps {
  onRandomize: () => void;
  onSave: (name: string) => void;
  onLoad: (preset: Preset) => void;
  onDelete: (name: string) => void;
  onImport: (importString: string) => void;
  onExport: () => void;
  presets: Preset[];
}

export default function ControlsPanel({
  onRandomize, onSave, onLoad, onDelete, onImport, onExport, presets
}: ControlsPanelProps) {
  const [presetName, setPresetName] = useState('');
  const [importString, setImportString] = useState('');

  const handleSave = () => {
    onSave(presetName);
    setPresetName('');
  };

  const handleImport = () => {
    onImport(importString);
    setImportString('');
  }

  return (
    <Card className="bg-card/50 border-primary/20 shadow-xl">
      <CardHeader>
        <CardTitle className="font-headline text-primary">Alchemist's Tools</CardTitle>
        <CardDescription>Manipulate the essence of your creation.</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-4">
        <Button onClick={onRandomize} variant="outline" className="transition-all hover:shadow-glow hover:text-accent-foreground hover:bg-accent"><Dices className="mr-2" /> Randomize</Button>

        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" className="transition-all hover:shadow-glow"><Save className="mr-2" /> Save Preset</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Save Character Preset</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <Label htmlFor="preset-name">Preset Name</Label>
              <Input id="preset-name" value={presetName} onChange={(e) => setPresetName(e.target.value)} placeholder="e.g., 'Shadow Rogue'" />
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button onClick={handleSave}>Save</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="w-full transition-all hover:shadow-glow" disabled={presets.length === 0}><FolderOpen className="mr-2" /> Load Preset <ChevronDown className="ml-auto"/></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56">
            {presets.map(preset => (
              <DropdownMenuItem key={preset.name} className="flex justify-between items-center" onSelect={(e) => e.preventDefault()}>
                <span onClick={() => onLoad(preset)} className="flex-grow">{preset.name}</span>
                <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-destructive" onClick={() => onDelete(preset.name)}>
                  <Trash2 className="h-4 w-4"/>
                </Button>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <Button onClick={onExport} variant="outline" className="transition-all hover:shadow-glow"><Download className="mr-2"/> Export</Button>
        
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" className="transition-all hover:shadow-glow"><Upload className="mr-2" /> Import</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Import Character Wildcard</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <Label htmlFor="import-string">Paste Wildcard String</Label>
              <Textarea id="import-string" value={importString} onChange={(e) => setImportString(e.target.value)} placeholder="Paste your character wildcard here..." />
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button onClick={handleImport}>Import</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>

      </CardContent>
    </Card>
  );
}
