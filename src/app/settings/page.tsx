
import fs from 'fs';
import path from 'path';
import { revalidatePath } from 'next/cache';
import SettingsClient from './SettingsClient';

const yamlFilePath = path.join(process.cwd(), 'src', 'lib', 'character-options.yaml');

export async function saveYamlConfig(content: string) {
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

export default function SettingsPage() {
  const yamlFileContent = fs.readFileSync(yamlFilePath, 'utf8');

  return (
    <main className="bg-accent min-h-screen">
      <SettingsClient initialContent={yamlFileContent} saveAction={saveYamlConfig} />
    </main>
  );
}
