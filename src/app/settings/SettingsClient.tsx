
'use client';

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

interface SettingsClientProps {
  initialContent: string;
  saveAction: (content: string) => Promise<{ success: boolean; error?: string }>;
}

export default function SettingsClient({ initialContent, saveAction }: SettingsClientProps) {
  const { toast } = useToast();
  const [content, setContent] = useState(initialContent);
  const [isPending, startTransition] = useTransition();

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
        Edit the character options YAML file directly. Changes will be reflected across the app after saving.
      </p>
      <Textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={25}
        className="!text-xs font-mono bg-background border-4 border-black p-4"
        placeholder="YAML content..."
      />
      <div className="mt-4 flex justify-end">
        <Button onClick={handleSave} disabled={isPending}>
          {isPending ? 'Saving...' : 'Save Configuration'}
        </Button>
      </div>
    </div>
  );
}
