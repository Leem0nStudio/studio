
'use client';

import { useState, useTransition, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { ArrowLeft, Upload } from 'lucide-react';

interface SettingsClientProps {
  initialContent: string;
  saveAction: (content: string) => Promise<{ success: boolean; error?: string }>;
}

export default function SettingsClient({ initialContent, saveAction }: SettingsClientProps) {
  const { toast } = useToast();
  const [content, setContent] = useState(initialContent);
  const [isPending, startTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSave = () => {
    startTransition(async () => {
      const result = await saveAction(content);
      if (result.success) {
        toast({ title: 'Success!', description: 'Configuration saved successfully.' });
      } else {
        toast({
          title: 'Error!',
          description: `Failed to save configuration: ${result.error}`,
          variant: 'destructive',
        });
      }
    });
  };

  const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      setContent(text);
      toast({ title: 'File Loaded!', description: 'Content loaded into the editor. Review and save.' });
    };
    reader.onerror = () => {
        toast({ title: 'Error!', description: 'Failed to read the file.', variant: 'destructive' });
    }
    reader.readAsText(file);
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="container mx-auto max-w-4xl p-4 font-body">
      <div className="flex items-center mb-4">
        <Link href="/" passHref>
          <Button variant="ghost" size="icon" className="mr-2">
            <ArrowLeft />
          </Button>
        </Link>
        <h1 className="text-2xl uppercase">App Configuration</h1>
      </div>

      <p className="text-muted-foreground mb-4">
        Edit the character options YAML file directly, or import a file to load its content. Changes will be reflected across the app after saving.
      </p>
      <Textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={25}
        className="!text-xs font-mono bg-background border-4 border-black p-4"
        placeholder="YAML content..."
      />
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileImport}
        className="hidden"
        accept=".yaml,.txt"
      />
      <div className="mt-4 flex justify-between">
        <Button onClick={triggerFileSelect} variant="outline" disabled={isPending}>
          <Upload className="mr-2 h-4 w-4" />
          Import from File
        </Button>
        <Button onClick={handleSave} disabled={isPending}>
          {isPending ? 'Saving...' : 'Save Configuration'}
        </Button>
      </div>
    </div>
  );
}
