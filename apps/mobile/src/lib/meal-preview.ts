const previews = new Map<string, string>();

/** In-memory only: food photos are never persisted on the server or on disk. */
export function setMealPreview(analysisId: string, dataUri: string): void {
  previews.set(analysisId, dataUri);
}

export function getMealPreview(analysisId: string): string | undefined {
  return previews.get(analysisId);
}
