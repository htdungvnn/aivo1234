import { useCallback, useEffect, useState } from 'react';
import { nutritionDayResponseSchema, type NutritionDayResponse } from '@aivo/contracts';
import { apiRequest } from '@/lib/api';

export interface MealDayState {
  data: NutritionDayResponse | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useMealDay(date?: string): MealDayState {
  const [data, setData] = useState<NutritionDayResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const refresh = useCallback(() => setReloadKey((key) => key + 1), []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    const query = date ? `?date=${encodeURIComponent(date)}` : '';
    apiRequest<unknown>(`/api/v1/nutrition/day${query}`)
      .then((payload) => {
        if (!active) return;
        setData(nutritionDayResponseSchema.parse(payload));
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setError(cause instanceof Error ? cause.message : 'Unable to load nutrition data.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [date, reloadKey]);

  return { data, loading, error, refresh };
}
