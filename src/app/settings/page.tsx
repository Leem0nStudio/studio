
import fs from 'fs';
import path from 'path';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useState, useTransition } from 'react';
import { revalidatePath } from 'next/cache';

const yamlFilePath = path.join(process.cwd(), 'src', 'lib', 'character-options.yaml');

async function saveYamlConfig(content: string) {
  'use server';
  try {
    fs.writeFileSync(yamlFilePath, content, 'utf8');
    revalidatePath('/'); // Revalidate the home page to reflect changes
    revalidatePath('/settings'); // Revalidate settings page as well
    return { success: true };
  } catch (error) {
    console.error('Failed to save YAML config:', error);
    return { success: false, error: (error as Error).message };
  }
}

function SettingsClient({ initialContent }: { initialContent: string }) {
  'use client';

  const { toast } = useToast();
  const [content, setContent] = useState(initialContent);
  const [isPending, startTransition] = useTransition();

  const handleSave = () => {
    startTransition(async () => {
      const result = await saveYamlConfig(content);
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
      <h1 className="text-2xl uppercase mb-4">App Configuration</h1>
      <p className="text-muted-foreground mb-4">
        Edit the character options YAML file directly. Changes will be reflected across the app.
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

export default function SettingsPage() {
  const yamlFileContent = fs.readFileSync(yamlFilePath, 'utf8');

  return (
    <main className="bg-accent min-h-screen">
      <SettingsClient initialContent={yamlFileContent} />
    </main>
  );
}
