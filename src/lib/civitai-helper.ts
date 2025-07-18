
/**
 * Extracts the modelId and modelVersionId from a Civitai URL.
 * @param url The Civitai URL (e.g., https://civitai.com/models/123/model-name or https://civitai.com/models/123?modelVersionId=456)
 * @returns An object with modelId and modelVersionId, or null if parsing fails.
 */
export function extractIdsFromCivitaiUrl(url: string): { modelId: string; modelVersionId: string | null } | null {
  try {
    const urlObject = new URL(url);
    
    // Regex to match /models/{modelId}
    const pathRegex = /\/models\/(\d+)/;
    const pathMatch = urlObject.pathname.match(pathRegex);
    
    if (!pathMatch || !pathMatch[1]) {
      return null;
    }

    const modelId = pathMatch[1];
    const modelVersionId = urlObject.searchParams.get('modelVersionId');

    return { modelId, modelVersionId };
  } catch (error) {
    // If the URL is invalid, the constructor will throw an error.
    console.error("Invalid URL provided to extractIdsFromCivitaiUrl", error);
    return null;
  }
}

    