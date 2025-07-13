import fs from 'fs';
import yaml from 'js-yaml';
import path from 'path';
import type { CharacterOptions } from './types';

const yamlFilePath = path.join(process.cwd(), 'src', 'lib', 'character-options.yaml');
const yamlFileContent = fs.readFileSync(yamlFilePath, 'utf8');

export const characterOptions = yaml.load(yamlFileContent) as CharacterOptions;
