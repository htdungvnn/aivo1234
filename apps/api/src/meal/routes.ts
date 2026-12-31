import { Hono } from 'hono';
import {
  analyzeFoodRequestSchema,
  calculateNutritionDay,
  createMealLogRequestSchema,
  dateSchema,
  mealErrorCodeSchema,
  searchFoodCatalog,
  updateMealLogRequestSchema,
  updateMealPlanRequestSchema,
  type MealErrorCode,
  type MealLog,
  type MealType,
  type NutritionTotals,
} from '@aivo/contracts';
import type { AuthInstance } from '../auth/index.ts';
import { resolveSession } from '../auth/session.ts';
import type { ApiEnv } from '../env.ts';
import { analyzeFoodImage } from './ai.ts';
import {
  ensureDefaultPlans,
  getAnalysisById,
  getLogById,
  listLogs,
  listPendingAnalyses,
  listPlans,
} from './service.ts';

type Variables = { auth: AuthInstance; userId: string };

function mealError(code: MealErrorCode, message: string, status: number): Response {
  return Response.json({ error: { code, message } }, { status });
}

function resolveDate(raw: string | undefined): string | null {
  const value = raw ?? new Date().toISOString().slice(0, 10);
  return dateSchema.safeParse(value).success ? value : null;
}

function nutritionParams(nutrition: NutritionTotals): [number, number, number, number] {
  return [
    nutrition.calories,
    nutrition.proteinGrams,
    nutrition.carbsGrams,
    nutrition.fatGrams,
  ];
}

function defaultMealTypeForHour(date: string): MealType {
  const now = new Date();
  if (date !== now.toISOString().slice(0, 10)) return 'lunch';
  const hour = now.getUTCHours();
  if (hour < 10) return 'breakfast';
  if (hour < 15) return 'lunch';
  if (hour < 21) return 'dinner';
  return 'snack';
}

export const mealRoutes = new Hono<{ Bindings: ApiEnv; Variables: Variables }>();

mealRoutes.use('*', async (c, next) => {
  const session = await resolveSession(c.get('auth'), c.req.raw.headers);
  if (!session) return mealError('UNAUTHENTICATED', 'Authentication required', 401);
  c.set('userId', session.user.id);
  await next();
});

mealRoutes.get('/nutrition/day', async (c) => {
  const date = resolveDate(c.req.query('date'));
  if (!date) return mealError('VALIDATION_ERROR', 'Invalid date.', 400);
  const userId = c.get('userId');
  const plans = await ensureDefaultPlans(c.env.DB, userId, date);
  const [logs, pendingAnalyses] = await Promise.all([
    listLogs(c.env.DB, userId, date),
    listPendingAnalyses(c.env.DB, userId, date),
  ]);
  return c.json(calculateNutritionDay({ date, plans, logs, pendingAnalyses }));
});

mealRoutes.get('/meals/plans', async (c) => {
  const date = resolveDate(c.req.query('date'));
  if (!date) return mealError('VALIDATION_ERROR', 'Invalid date.', 400);
  return c.json({ plans: await ensureDefaultPlans(c.env.DB, c.get('userId'), date) });
});

mealRoutes.patch('/meals/plans/:id', async (c) => {
  const parsed = updateMealPlanRequestSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return mealError('VALIDATION_ERROR', 'Invalid meal plan update.', 400);
  const id = c.req.param('id');
  const userId = c.get('userId');
  const result = await c.env.DB.prepare(
    'UPDATE "mealPlan" SET "status" = ?, "updatedAt" = ? WHERE "id" = ? AND "userId" = ?',
  ).bind(parsed.data.status, new Date().toISOString(), id, userId).run();
  if (result.meta.changes !== 1) return mealError('NOT_FOUND', 'Meal plan not found.', 404);
  const plans = await listPlans(c.env.DB, userId, new Date().toISOString().slice(0, 10));
  const updated = plans.find((plan) => plan.id === id)
    ?? await c.env.DB.prepare('SELECT * FROM "mealPlan" WHERE "id" = ? AND "userId" = ?').bind(id, userId).first();
  return c.json({ plan: updated });
});

mealRoutes.get('/meals/search', (c) => {
  const query = c.req.query('q') ?? '';
  if (query.length > 120) return mealError('VALIDATION_ERROR', 'Search query too long.', 400);
  return c.json({ items: searchFoodCatalog(query) });
});

mealRoutes.post('/meals/analyze', async (c) => {
  const parsed = analyzeFoodRequestSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return mealError('VALIDATION_ERROR', 'Invalid image or meal type.', 400);
  const base64 = parsed.data.imageBase64.slice(parsed.data.imageBase64.indexOf(',') + 1);
  if (base64.length > 5_600_000) return mealError('VALIDATION_ERROR', 'Image exceeds 4 MB limit.', 400);

  const outcome = await analyzeFoodImage(c.env.AI, parsed.data.imageBase64, parsed.data.mealType);
  if ('error' in outcome) {
    return outcome.error === 'AI_UNAVAILABLE'
      ? mealError('AI_UNAVAILABLE', 'Food analysis is not available.', 503)
      : mealError('AI_INVALID_RESPONSE', 'Unable to analyze the food image.', 502);
  }

  const userId = c.get('userId');
  const date = new Date().toISOString().slice(0, 10);
  const mealType = outcome.result.mealType ?? defaultMealTypeForHour(date);
  const id = crypto.randomUUID();
  await c.env.DB.prepare(
    'INSERT INTO "aiFoodAnalysis" ("id", "userId", "date", "mealType", "title", "foodsJson", "calories", "proteinGrams", "carbsGrams", "fatGrams", "status", "createdAt") VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
  ).bind(
    id, userId, date, mealType, outcome.result.title, JSON.stringify(outcome.result.foods),
    ...nutritionParams(outcome.result.nutrition), 'pending', new Date().toISOString(),
  ).run();
  const analysis = await getAnalysisById(c.env.DB, userId, id);
  return c.json({ analysis }, 201);
});

mealRoutes.post('/meals/logs', async (c) => {
  const parsed = createMealLogRequestSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return mealError('VALIDATION_ERROR', 'Invalid meal log.', 400);
  const userId = c.get('userId');
  const date = parsed.data.loggedAt ? parsed.data.loggedAt.slice(0, 10) : new Date().toISOString().slice(0, 10);
  const now = new Date().toISOString();
  const id = crypto.randomUUID();

  if (parsed.data.analysisId) {
    const analysis = await getAnalysisById(c.env.DB, userId, parsed.data.analysisId);
    if (!analysis) return mealError('NOT_FOUND', 'Food analysis not found.', 404);
    const existingLog = await c.env.DB.prepare(
      'SELECT "id" FROM "mealLog" WHERE "analysisId" = ? AND "userId" = ?',
    ).bind(analysis.id, userId).first();
    if (existingLog) return mealError('CONFLICT', 'Food analysis has already been confirmed.', 409);
    const claim = c.env.DB.prepare(
      'UPDATE "aiFoodAnalysis" SET "status" = ? WHERE "id" = ? AND "userId" = ? AND "status" = ?',
    ).bind('confirmed', analysis.id, userId, 'pending');
    const insert = c.env.DB.prepare(
      'INSERT INTO "mealLog" ("id", "userId", "date", "mealType", "name", "calories", "proteinGrams", "carbsGrams", "fatGrams", "loggedAt", "analysisId", "createdAt", "updatedAt") VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    ).bind(
      id, userId, date, parsed.data.mealType, parsed.data.name,
      ...nutritionParams(parsed.data.nutrition),
      parsed.data.loggedAt ?? now, analysis.id, now, now,
    );
    const [claimResult] = await c.env.DB.batch([claim, insert]);
    if (claimResult.meta.changes !== 1) {
      return mealError('CONFLICT', 'Food analysis has already been confirmed.', 409);
    }
  } else {
    await c.env.DB.prepare(
      'INSERT INTO "mealLog" ("id", "userId", "date", "mealType", "name", "calories", "proteinGrams", "carbsGrams", "fatGrams", "loggedAt", "analysisId", "createdAt", "updatedAt") VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?)',
    ).bind(
      id, userId, date, parsed.data.mealType, parsed.data.name,
      ...nutritionParams(parsed.data.nutrition), parsed.data.loggedAt ?? now, now, now,
    ).run();
  }

  const log = await getLogById(c.env.DB, userId, id);
  return c.json({ log }, 201);
});

mealRoutes.patch('/meals/logs/:id', async (c) => {
  const parsed = updateMealLogRequestSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return mealError('VALIDATION_ERROR', 'Invalid meal log update.', 400);
  const id = c.req.param('id');
  const userId = c.get('userId');
  const existing = await getLogById(c.env.DB, userId, id);
  if (!existing) return mealError('NOT_FOUND', 'Meal log not found.', 404);

  const data = parsed.data;
  const next: MealLog = {
    ...existing,
    mealType: data.mealType ?? existing.mealType,
    name: data.name ?? existing.name,
    nutrition: data.nutrition ?? existing.nutrition,
    loggedAt: data.loggedAt ?? existing.loggedAt,
  };
  const result = await c.env.DB.prepare(
    'UPDATE "mealLog" SET "date" = ?, "mealType" = ?, "name" = ?, "calories" = ?, "proteinGrams" = ?, "carbsGrams" = ?, "fatGrams" = ?, "loggedAt" = ?, "updatedAt" = ? WHERE "id" = ? AND "userId" = ?',
  ).bind(
    next.loggedAt.slice(0, 10), next.mealType, next.name,
    ...nutritionParams(next.nutrition), next.loggedAt, new Date().toISOString(), id, userId,
  ).run();
  if (result.meta.changes !== 1) return mealError('NOT_FOUND', 'Meal log not found.', 404);
  return c.json({ log: await getLogById(c.env.DB, userId, id) });
});

mealRoutes.delete('/meals/logs/:id', async (c) => {
  const id = c.req.param('id');
  const result = await c.env.DB.prepare(
    'DELETE FROM "mealLog" WHERE "id" = ? AND "userId" = ?',
  ).bind(id, c.get('userId')).run();
  if (result.meta.changes !== 1) return mealError('NOT_FOUND', 'Meal log not found.', 404);
  return c.body(null, 204);
});

export { mealErrorCodeSchema };
