'use client';

import { useMemo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Copy, Wand2, Loader2 } from 'lucide-react';
import { CharacterConfiguration } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { improvePrompt } from '@/ai/flows/improve-prompt';
import { Separator } from './ui/separator';

interface PromptPanelProps {
  config: CharacterConfiguration;
}

export default function PromptPanel({ config }: PromptPanelProps) {
  const { toast } = useToast();
  const [isImproving, setIsImproving] = useState(false);
  const [improvedPrompt, setImprovedPrompt] = useState('');

  const generatedPrompt = useMemo(() => {
    const basePrompt = "A detailed portrait of a fantasy character, ";
    const parts = Object.values(config)
      .filter((item): item is NonNullable<typeof item> => !!item)
      .map(item => item.prompt);
    
    if (parts.length === 0) {
      return "Select gear to start building your character prompt.";
    }

    return basePrompt + parts.join(', ') + ".";
  }, [config]);

  const handleCopy = (text: string) => {
    if (text.startsWith('Select gear')) return;
    navigator.clipboard.writeText(text);
    toast({ title: 'Prompt Copied!', description: 'Ready to paste into your image generator.' });
  };

  const handleImprovePrompt = async () => {
    if (generatedPrompt.startsWith('Select gear')) {
      toast({ variant: 'destructive', title: 'Cannot Improve', description: 'Please select some gear first to generate a base prompt.' });
      return;
    }
    setIsImproving(true);
    setImprovedPrompt('');
    try {
      const result = await improvePrompt({ prompt: generatedPrompt });
      setImprovedPrompt(result.refinedPrompt);
      toast({ title: 'Prompt Refined', description: 'The alchemist\'s AI has enhanced your vision.' });
    } catch (error) {
      console.error('Failed to improve prompt', error);
      toast({ variant: 'destructive', title: 'Error', description: 'The AI failed to refine the prompt.' });
    } finally {
      setIsImproving(false);
    }
  };

  return (
    <Card className="bg-card/50 border-primary/20 shadow-xl">
      <CardHeader>
        <CardTitle className="font-headline text-primary">Generated Prompt</CardTitle>
        <CardDescription>Your character concept, ready for creation.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative">
          <Textarea
            readOnly
            value={generatedPrompt}
            className="h-32 bg-input/50 resize-none font-mono text-sm"
            aria-label="Generated Prompt"
          />
          <Button
            size="icon"
            variant="ghost"
            className="absolute top-2 right-2 h-7 w-7"
            onClick={() => handleCopy(generatedPrompt)}
            title="Copy Prompt"
          >
            <Copy className="h-4 w-4" />
          </Button>
        </div>
        
        <Separator/>

        <div>
          <Button onClick={handleImprovePrompt} disabled={isImproving} className="w-full transition-all hover:shadow-glow">
            {isImproving ? <Loader2 className="animate-spin mr-2" /> : <Wand2 className="mr-2" />}
            {isImproving ? 'Refining...' : 'Refine with AI'}
          </Button>
        </div>

        { (isImproving || improvedPrompt) && (
          <div className="relative">
            <Textarea
              readOnly
              value={isImproving ? "The AI is weaving its magic..." : improvedPrompt}
              className="h-32 bg-input/50 resize-none font-mono text-sm"
              aria-label="AI Refined Prompt"
            />
             {improvedPrompt && !isImproving && (
               <Button
                size="icon"
                variant="ghost"
                className="absolute top-2 right-2 h-7 w-7"
                onClick={() => handleCopy(improvedPrompt)}
                title="Copy Refined Prompt"
              >
                <Copy className="h-4 w-4" />
              </Button>
             )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
