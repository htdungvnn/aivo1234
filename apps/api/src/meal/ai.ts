import {
  aiAnalysisResultSchema,
  mealTypeSchema,
  type AIAnalysisResult,
  type MealType,
} from '@aivo/contracts';

export const FOOD_ANALYSIS_MODEL = '@cf/meta/llama-3.2-11b-vision-instruct';

const SYSTEM_PROMPT = [
  'You estimate food nutrition from a photo for a fitness app.',
  'Return ONLY a JSON object matching:',
  '{"title": string, "foods": [{"name": string, "estimatedGrams": number}],',
  '"nutrition": {"calories": integer, "proteinGrams": integer, "carbsGrams": integer, "fatGrams": integer}}.',
  'Values must be non-negative estimates, calories <= 10000, macro grams <= 1000.',
  'Never provide medical advice or claims of exactness.',
].join(' ');

export type FoodAnalysisError = 'AI_UNAVAILABLE' | 'AI_INVALID_RESPONSE';

export async function analyzeFoodImage(
  ai: Ai | undefined,
  imageBase64: string,
  mealType?: MealType,
): Promise<{ result: AIAnalysisResult } | { error: FoodAnalysisError }> {
  if (!ai) return { error: 'AI_UNAVAILABLE' };

  try {
    const response = await ai.run(
      FOOD_ANALYSIS_MODEL,
      {
        image: imageBase64,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: 'Estimate the foods and nutrition for this meal photo.' },
        ],
      },
    );
    const raw = (response as { response?: unknown })?.response;
    const text = typeof raw === 'string' ? raw : raw == null ? JSON.stringify(response) : null;
    if (!text) return { error: 'AI_INVALID_RESPONSE' };

    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      return { error: 'AI_INVALID_RESPONSE' };
    }
    const validated = aiAnalysisResultSchema.safeParse(parsed);
    if (!validated.success) return { error: 'AI_INVALID_RESPONSE' };
    const result = validated.data;
    return {
      result: {
        ...result,
        mealType: mealType ?? result.mealType ?? mealTypeSchema.options[0],
      },
    };
  } catch {
    return { error: 'AI_INVALID_RESPONSE' };
  }
}
