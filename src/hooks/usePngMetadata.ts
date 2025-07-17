
'use client';

import { getchunks } from 'png-itxt';

/**
 * Custom hook to extract generation parameters from a PNG file's metadata.
 */
export function usePngMetadata() {
  /**
   * Extracts the 'parameters' text chunk from a PNG file.
   * @param file The PNG file object.
   * @returns A promise that resolves with the parameters string if found, otherwise null.
   */
  const extractPngParameters = (file: File): Promise<string | null> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (event) => {
        try {
          const arrayBuffer = event.target?.result;
          if (arrayBuffer instanceof ArrayBuffer) {
            const buffer = new Uint8Array(arrayBuffer);
            const chunks = getchunks(buffer);
            
            // Find the text chunk containing the generation parameters.
            // A1111 and others store it in a 'tEXt' chunk with the keyword 'parameters'.
            const paramsChunk = chunks.find(chunk =>
              chunk.name === 'tEXt' && chunk.keyword === 'parameters'
            );

            if (paramsChunk && typeof paramsChunk.text === 'string') {
              resolve(paramsChunk.text);
            } else {
              resolve(null); // No parameters chunk found
            }
          } else {
            resolve(null);
          }
        } catch (error) {
          console.error('Error parsing PNG metadata:', error);
          reject(error);
        }
      };

      reader.onerror = (error) => {
        console.error('Error reading file:', error);
        reject(error);
      };

      reader.readAsArrayBuffer(file);
    });
  };

  return { extractPngParameters };
}
