import { authErrorCodeSchema, mealErrorCodeSchema, OAuthProviderSchema, TERMS_ACCEPTANCE_EVIDENCE, TERMS_VERSION } from '@aivo/contracts';

const bearerAuth = [{ bearerAuth: [] }, { cookieAuth: [] }];

const json = <T>(schema: T, description: string) => ({
  description,
  content: { 'application/json': { schema } },
});

const authErrorResponse = (description: string) =>
  json({ $ref: '#/components/schemas/AuthErrorResponse' }, description);

const mealErrorResponse = (description: string) =>
  json({ $ref: '#/components/schemas/MealErrorResponse' }, description);

const mealResponses = {
  badRequest: mealErrorResponse('Validation error'),
  unauthorized: mealErrorResponse('Authentication required'),
  notFound: mealErrorResponse('Resource not found'),
  conflict: mealErrorResponse('Food analysis already confirmed'),
  aiUnavailable: mealErrorResponse('Workers AI binding is not configured'),
  aiInvalidResponse: mealErrorResponse('Workers AI returned an invalid analysis'),
  internalError: mealErrorResponse('Internal server error'),
};

const responses = {
  badRequest: authErrorResponse('Validation error'),
  unauthorized: authErrorResponse('Authentication required'),
  forbidden: authErrorResponse('Forbidden'),
  tooManyRequests: authErrorResponse('Rate limited'),
  internalError: authErrorResponse('Internal server error'),
  providerUnavailable: authErrorResponse('Social provider is not configured'),
};

const publicUser = { $ref: '#/components/schemas/PublicUser' };
const otpSignInResponse = { $ref: '#/components/schemas/OtpSignInResponse' };
const sessionInfo = { $ref: '#/components/schemas/SessionInfo' };
const betterAuthError = {
  description: 'Better Auth error response',
  content: {
    'application/json': {
      schema: {
        type: 'object',
        properties: {
          code: { type: 'string' },
          message: { type: 'string' },
        },
      },
    },
  },
};
const sessionHeaders = {
  'set-auth-token': { description: 'Bearer session token.', schema: { type: 'string' } },
  'set-cookie': { description: 'HttpOnly, Secure session cookie.', schema: { type: 'string' } },
};

export const openApiSpec = {
  openapi: '3.1.0',
  info: {
    title: 'AIVO API',
    version: '1.0.0',
    description:
      'Nutrition and fitness API for AIVO. Authenticated endpoints accept a Bearer token (`Authorization: Bearer <token>`) or the session cookie issued by `/api/v1/auth/otp/verify`.',
  },
  tags: [
    { name: 'General', description: 'Service information and API specification' },
    { name: 'Auth', description: 'AIVO v1 authentication endpoints' },
    { name: 'Nutrition & Meals', description: 'Nutrition day summary, meal plans, logs, catalog search, and AI food photo analysis' },
    { name: 'Better Auth', description: 'Underlying Better Auth endpoints exposed at /api/auth/*' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'Session token',
        description: 'Token returned by `/api/v1/auth/otp/verify` or `/api/v1/auth/social`.',
      },
      cookieAuth: {
        type: 'apiKey',
        in: 'cookie',
        name: 'better-auth.session_token',
        description: 'HttpOnly, Secure session cookie set on successful authentication.',
      },
    },
    parameters: {
      SessionId: {
        name: 'id',
        in: 'path',
        required: true,
        description: 'Identifier of the session to revoke. Must be the current session.',
        schema: { type: 'string', maxLength: 128 },
      },
    },
    schemas: {
      AuthErrorCode: {
        type: 'string',
        enum: authErrorCodeSchema.options,
      },
      MealErrorCode: {
        type: 'string',
        enum: mealErrorCodeSchema.options,
      },
      MealErrorResponse: {
        type: 'object',
        required: ['error'],
        additionalProperties: false,
        properties: {
          error: {
            type: 'object',
            required: ['code', 'message'],
            additionalProperties: false,
            properties: {
              code: { $ref: '#/components/schemas/MealErrorCode' },
              message: { type: 'string' },
            },
          },
        },
      },
      NutritionTotals: {
        type: 'object',
        required: ['calories', 'proteinGrams', 'carbsGrams', 'fatGrams'],
        additionalProperties: false,
        properties: {
          calories: { type: 'integer', minimum: 0 },
          proteinGrams: { type: 'integer', minimum: 0 },
          carbsGrams: { type: 'integer', minimum: 0 },
          fatGrams: { type: 'integer', minimum: 0 },
        },
      },
      MealType: {
        type: 'string',
        enum: ['breakfast', 'lunch', 'dinner', 'snack'],
      },
      MealPlan: {
        type: 'object',
        required: ['id', 'date', 'mealType', 'status', 'name', 'nutrition'],
        properties: {
          id: { type: 'string' },
          date: { type: 'string', format: 'date' },
          mealType: { $ref: '#/components/schemas/MealType' },
          status: { type: 'string', enum: ['planned', 'skipped'] },
          name: { type: 'string' },
          nutrition: { $ref: '#/components/schemas/NutritionTotals' },
        },
      },
      MealLog: {
        type: 'object',
        required: ['id', 'date', 'mealType', 'name', 'nutrition', 'loggedAt'],
        properties: {
          id: { type: 'string' },
          date: { type: 'string', format: 'date' },
          mealType: { $ref: '#/components/schemas/MealType' },
          name: { type: 'string' },
          nutrition: { $ref: '#/components/schemas/NutritionTotals' },
          loggedAt: { type: 'string', format: 'date-time' },
          analysisId: { type: ['string', 'null'] },
        },
      },
      AiFoodAnalysis: {
        type: 'object',
        required: ['id', 'date', 'mealType', 'title', 'foods', 'nutrition', 'status', 'createdAt'],
        properties: {
          id: { type: 'string' },
          date: { type: 'string', format: 'date' },
          mealType: { $ref: '#/components/schemas/MealType' },
          title: { type: 'string' },
          foods: {
            type: 'array',
            items: {
              type: 'object',
              required: ['name', 'estimatedGrams'],
              properties: {
                name: { type: 'string' },
                estimatedGrams: { type: 'number', minimum: 0 },
              },
            },
          },
          nutrition: { $ref: '#/components/schemas/NutritionTotals' },
          status: { type: 'string', enum: ['pending', 'confirmed', 'discarded'] },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      NutritionDayResponse: {
        type: 'object',
        required: ['date', 'targets', 'consumed', 'remainingCalories', 'calorieProgress', 'plans', 'logs', 'pendingAnalyses'],
        properties: {
          date: { type: 'string', format: 'date' },
          targets: { $ref: '#/components/schemas/NutritionTotals' },
          consumed: { $ref: '#/components/schemas/NutritionTotals' },
          remainingCalories: { type: 'integer' },
          calorieProgress: { type: 'number', minimum: 0, maximum: 1 },
          plans: { type: 'array', items: { $ref: '#/components/schemas/MealPlan' } },
          logs: { type: 'array', items: { $ref: '#/components/schemas/MealLog' } },
          pendingAnalyses: { type: 'array', items: { $ref: '#/components/schemas/AiFoodAnalysis' } },
        },
      },
      FoodCatalogItem: {
        type: 'object',
        required: ['id', 'name', 'servingLabel', 'nutrition'],
        properties: {
          id: { type: 'string' },
          name: { type: 'string' },
          servingLabel: { type: 'string' },
          nutrition: { $ref: '#/components/schemas/NutritionTotals' },
        },
      },
      AuthErrorResponse: {
        type: 'object',
        required: ['error'],
        additionalProperties: false,
        properties: {
          error: {
            type: 'object',
            required: ['code', 'message'],
            additionalProperties: false,
            properties: {
              code: { $ref: '#/components/schemas/AuthErrorCode' },
              message: { type: 'string' },
            },
          },
        },
      },
      PublicUser: {
        type: 'object',
        required: ['id', 'email', 'emailVerified', 'displayName', 'avatarUrl'],
        additionalProperties: false,
        properties: {
          id: { type: 'string' },
          email: { type: 'string', format: 'email' },
          emailVerified: { type: 'boolean' },
          displayName: { type: 'string' },
          avatarUrl: { type: ['string', 'null'], format: 'uri' },
        },
      },
      CurrentUserResponse: {
        type: 'object',
        required: ['user'],
        properties: { user: publicUser },
      },
      SendOtpRequest: {
        type: 'object',
        required: ['email'],
        additionalProperties: false,
        properties: {
          email: { type: 'string', format: 'email', description: 'Trimmed and lowercased email address.' },
          type: { type: 'string', enum: ['sign-in'], default: 'sign-in' },
        },
      },
      SendOtpResponse: {
        type: 'object',
        required: ['success'],
        properties: { success: { type: 'boolean', const: true } },
      },
      VerifyOtpRequest: {
        type: 'object',
        required: ['email', 'otp'],
        additionalProperties: false,
        properties: {
          email: { type: 'string', format: 'email' },
          otp: { type: 'string', pattern: '^\\d{6}$', description: '6-digit verification code.' },
        },
      },
      OtpSignInResponse: {
        type: 'object',
        required: ['user'],
        properties: {
          user: publicUser,
          token: {
            type: 'string',
            description: 'Session token for Bearer authentication, also returned in `set-auth-token`.',
          },
        },
      },
      SocialAuthRequest: {
        type: 'object',
        required: ['provider'],
        additionalProperties: false,
        properties: {
          provider: { type: 'string', enum: OAuthProviderSchema.options },
          callbackURL: { type: 'string', description: 'Redirect destination after social authentication.' },
          idToken: { type: 'string', description: 'Optional ID token for direct social sign-in.' },
        },
      },
      SocialAuthResponse: {
        type: 'object',
        properties: {
          user: { oneOf: [publicUser, { type: 'null' }] },
          token: { type: 'string', description: 'Session token when issued by Better Auth.' },
        },
      },
      SessionInfo: {
        type: 'object',
        required: ['id', 'expiresAt', 'createdAt', 'current'],
        additionalProperties: false,
        properties: {
          id: { type: 'string' },
          expiresAt: { type: 'string', format: 'date-time' },
          createdAt: { type: 'string', format: 'date-time' },
          current: { type: 'boolean' },
        },
      },
      ListSessionsResponse: {
        type: 'object',
        required: ['sessions'],
        properties: { sessions: { type: 'array', items: sessionInfo } },
      },
      SignOutResponse: {
        type: 'object',
        required: ['success'],
        properties: { success: { type: 'boolean', const: true } },
      },
      RecordTermsAcceptanceRequest: {
        type: 'object',
        required: ['termsVersion', 'evidence'],
        additionalProperties: false,
        properties: {
          termsVersion: { type: 'string', enum: [TERMS_VERSION] },
          evidence: { type: 'string', enum: [TERMS_ACCEPTANCE_EVIDENCE] },
        },
      },
      TermsAcceptance: {
        type: 'object',
        required: ['userId', 'termsVersion', 'acceptedAt', 'evidence'],
        additionalProperties: false,
        properties: {
          userId: { type: 'string' },
          termsVersion: { type: 'string' },
          acceptedAt: { type: 'string', format: 'date-time' },
          evidence: { type: 'string' },
        },
      },
      RecordTermsAcceptanceResponse: {
        type: 'object',
        required: ['acceptance'],
        properties: { acceptance: { $ref: '#/components/schemas/TermsAcceptance' } },
      },
      BetterAuthUser: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          email: { type: 'string', format: 'email' },
          emailVerified: { type: 'boolean' },
          name: { type: 'string' },
          image: { type: ['string', 'null'] },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      BetterAuthSession: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          token: { type: 'string' },
          expiresAt: { type: 'string', format: 'date-time' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
          ipAddress: { type: ['string', 'null'] },
          userAgent: { type: ['string', 'null'] },
          userId: { type: 'string' },
        },
      },
    },
  },
  paths: {
    '/api/v1/nutrition/day': {
      get: {
        summary: 'Get nutrition day summary',
        description: 'Returns defaults targets, 4 meal plans, confirmed meal logs, and pending AI analyses for the requested date (UTC today by default).',
        operationId: 'getNutritionDay',
        tags: ['Nutrition & Meals'],
        security: bearerAuth,
        parameters: [
          { name: 'date', in: 'query', schema: { type: 'string', format: 'date' }, description: 'Date in YYYY-MM-DD format (defaults to current UTC date).' },
        ],
        responses: {
          '200': json({ $ref: '#/components/schemas/NutritionDayResponse' }, 'Nutrition day summary'),
          '400': mealResponses.badRequest,
          '401': mealResponses.unauthorized,
          '500': mealResponses.internalError,
        },
      },
    },
    '/api/v1/meals/plans': {
      get: {
        summary: 'List meal plans',
        operationId: 'listMealPlans',
        tags: ['Nutrition & Meals'],
        security: bearerAuth,
        parameters: [
          { name: 'date', in: 'query', schema: { type: 'string', format: 'date' }, description: 'Date in YYYY-MM-DD format (defaults to current UTC date).' },
        ],
        responses: {
          '200': json({ type: 'object', required: ['plans'], properties: { plans: { type: 'array', items: { $ref: '#/components/schemas/MealPlan' } } } }, 'Meal plans'),
          '400': mealResponses.badRequest,
          '401': mealResponses.unauthorized,
        },
      },
    },
    '/api/v1/meals/plans/{id}': {
      patch: {
        summary: 'Update meal plan status',
        operationId: 'updateMealPlan',
        tags: ['Nutrition & Meals'],
        security: bearerAuth,
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['status'],
                properties: { status: { type: 'string', enum: ['planned', 'skipped'] } },
              },
            },
          },
        },
        responses: {
          '200': json({ type: 'object', required: ['plan'], properties: { plan: { $ref: '#/components/schemas/MealPlan' } } }, 'Updated meal plan'),
          '400': mealResponses.badRequest,
          '401': mealResponses.unauthorized,
          '404': mealResponses.notFound,
        },
      },
    },
    '/api/v1/meals/search': {
      get: {
        summary: 'Search the static food catalog',
        operationId: 'searchFoodCatalog',
        tags: ['Nutrition & Meals'],
        security: bearerAuth,
        parameters: [{ name: 'q', in: 'query', schema: { type: 'string', maxLength: 120 } }],
        responses: {
          '200': json({ type: 'object', required: ['items'], properties: { items: { type: 'array', items: { $ref: '#/components/schemas/FoodCatalogItem' } } } }, 'Matching catalog items'),
          '400': mealResponses.badRequest,
          '401': mealResponses.unauthorized,
        },
      },
    },
    '/api/v1/meals/analyze': {
      post: {
        summary: 'Analyze a food photo with Workers AI',
        description: 'Calls `@cf/meta/llama-3.2-11b-vision-instruct` and returns a pending AI food analysis. The image is not persisted.',
        operationId: 'analyzeFoodImage',
        tags: ['Nutrition & Meals'],
        security: bearerAuth,
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['imageBase64'],
                properties: {
                  imageBase64: { type: 'string', description: 'data:image/jpeg;base64,... or data:image/png;base64,... (max 4 MB).' },
                  mealType: { $ref: '#/components/schemas/MealType' },
                },
              },
            },
          },
        },
        responses: {
          '201': json({ type: 'object', required: ['analysis'], properties: { analysis: { $ref: '#/components/schemas/AiFoodAnalysis' } } }, 'Pending analysis created'),
          '400': mealResponses.badRequest,
          '401': mealResponses.unauthorized,
          '502': mealResponses.aiInvalidResponse,
          '503': mealResponses.aiUnavailable,
        },
      },
    },
    '/api/v1/meals/logs': {
      post: {
        summary: 'Create a meal log',
        description: 'When `analysisId` is provided, confirms the pending analysis atomically; repeated confirmation returns 409 CONFLICT.',
        operationId: 'createMealLog',
        tags: ['Nutrition & Meals'],
        security: bearerAuth,
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['mealType', 'name', 'nutrition'],
                properties: {
                  analysisId: { type: 'string' },
                  mealType: { $ref: '#/components/schemas/MealType' },
                  name: { type: 'string', maxLength: 120 },
                  nutrition: { $ref: '#/components/schemas/NutritionTotals' },
                  loggedAt: { type: 'string', format: 'date-time' },
                },
              },
            },
          },
        },
        responses: {
          '201': json({ type: 'object', required: ['log'], properties: { log: { $ref: '#/components/schemas/MealLog' } } }, 'Meal log created'),
          '400': mealResponses.badRequest,
          '401': mealResponses.unauthorized,
          '404': mealResponses.notFound,
          '409': mealResponses.conflict,
        },
      },
    },
    '/api/v1/meals/logs/{id}': {
      patch: {
        summary: 'Update a meal log',
        operationId: 'updateMealLog',
        tags: ['Nutrition & Meals'],
        security: bearerAuth,
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  mealType: { $ref: '#/components/schemas/MealType' },
                  name: { type: 'string', maxLength: 120 },
                  nutrition: { $ref: '#/components/schemas/NutritionTotals' },
                  loggedAt: { type: 'string', format: 'date-time' },
                },
              },
            },
          },
        },
        responses: {
          '200': json({ type: 'object', required: ['log'], properties: { log: { $ref: '#/components/schemas/MealLog' } } }, 'Updated meal log'),
          '400': mealResponses.badRequest,
          '401': mealResponses.unauthorized,
          '404': mealResponses.notFound,
        },
      },
      delete: {
        summary: 'Delete a meal log',
        operationId: 'deleteMealLog',
        tags: ['Nutrition & Meals'],
        security: bearerAuth,
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          '204': { description: 'Meal log deleted' },
          '401': mealResponses.unauthorized,
          '404': mealResponses.notFound,
        },
      },
    },
    '/': {
      get: {
        summary: 'Root greeting',
        operationId: 'getRoot',
        tags: ['General'],
        responses: {
          '200': {
            description: 'Plain-text greeting',
            content: { 'text/plain': { schema: { type: 'string', example: 'AIVO API' } } },
          },
        },
      },
    },
    '/openapi.json': {
      get: {
        summary: 'OpenAPI specification',
        operationId: 'getOpenApiSpec',
        tags: ['General'],
        responses: {
          '200': json({ type: 'object' }, 'OpenAPI 3.1 document'),
        },
      },
    },
    '/docs': {
      get: {
        summary: 'Swagger UI',
        operationId: 'getDocs',
        tags: ['General'],
        responses: {
          '200': {
            description: 'Interactive API documentation',
            content: { 'text/html': { schema: { type: 'string' } } },
          },
        },
      },
    },
    '/api/v1/auth/otp/send': {
      post: {
        summary: 'Send sign-in OTP email',
        operationId: 'sendOtp',
        tags: ['Auth'],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/SendOtpRequest' } } } },
        responses: {
          '200': json({ $ref: '#/components/schemas/SendOtpResponse' }, 'Verification code sent'),
          '400': responses.badRequest,
          '429': responses.tooManyRequests,
          '502': authErrorResponse('OTP email delivery failed'),
          '500': responses.internalError,
        },
      },
    },
    '/api/v1/auth/otp/verify': {
      post: {
        summary: 'Verify OTP and start a session',
        operationId: 'verifyOtp',
        tags: ['Auth'],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/VerifyOtpRequest' } } } },
        responses: {
          '200': {
            description: 'Authenticated user and session',
            headers: sessionHeaders,
            content: { 'application/json': { schema: otpSignInResponse } },
          },
          '400': responses.badRequest,
          '429': responses.tooManyRequests,
          '500': responses.internalError,
        },
      },
    },
    '/api/v1/auth/social': {
      post: {
        summary: 'Sign in with a social provider',
        operationId: 'signInSocial',
        tags: ['Auth'],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/SocialAuthRequest' } } } },
        responses: {
          '200': {
            description: 'Authenticated user and session',
            headers: sessionHeaders,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/SocialAuthResponse' } } },
          },
          '3XX': {
            description: 'Redirect to the OAuth provider authorization URL',
            headers: {
              location: { description: 'Provider authorization URL.', schema: { type: 'string', format: 'uri' } },
              'set-cookie': { description: 'OAuth state cookie.', schema: { type: 'string' } },
            },
          },
          '400': responses.badRequest,
          '500': responses.internalError,
          '503': responses.providerUnavailable,
        },
      },
    },
    '/api/v1/auth/me': {
      get: {
        summary: 'Get the current authenticated user',
        operationId: 'getMe',
        tags: ['Auth'],
        security: bearerAuth,
        responses: {
          '200': json({ $ref: '#/components/schemas/CurrentUserResponse' }, 'Authenticated user'),
          '401': responses.unauthorized,
          '500': responses.internalError,
        },
      },
    },
    '/api/v1/auth/sessions': {
      get: {
        summary: 'List active sessions for the current user',
        operationId: 'listSessions',
        tags: ['Auth'],
        security: bearerAuth,
        responses: {
          '200': json({ $ref: '#/components/schemas/ListSessionsResponse' }, 'Active sessions'),
          '401': responses.unauthorized,
          '500': responses.internalError,
        },
      },
    },
    '/api/v1/auth/sessions/{id}': {
      delete: {
        summary: 'Revoke the current session',
        operationId: 'revokeSession',
        tags: ['Auth'],
        security: bearerAuth,
        parameters: [{ $ref: '#/components/parameters/SessionId' }],
        responses: {
          '204': { description: 'Session revoked' },
          '400': responses.badRequest,
          '401': responses.unauthorized,
          '403': responses.forbidden,
          '500': responses.internalError,
        },
      },
    },
    '/api/v1/auth/logout': {
      post: {
        summary: 'Sign out the current session',
        operationId: 'signOut',
        tags: ['Auth'],
        security: bearerAuth,
        responses: {
          '200': json({ $ref: '#/components/schemas/SignOutResponse' }, 'Signed out'),
          '401': responses.unauthorized,
          '500': responses.internalError,
        },
      },
    },
    '/api/v1/auth/terms-acceptance': {
      post: {
        summary: 'Record versioned Terms of Service acceptance evidence',
        description: 'Idempotent per (userId, termsVersion); uses the authenticated session user identity.',
        operationId: 'recordTermsAcceptance',
        tags: ['Auth'],
        security: [{ bearerAuth: [] }, { cookieAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/RecordTermsAcceptanceRequest' },
            },
          },
        },
        responses: {
          '200': json({ $ref: '#/components/schemas/RecordTermsAcceptanceResponse' }, 'Acceptance evidence recorded'),
          '400': responses.badRequest,
          '401': responses.unauthorized,
          '500': responses.internalError,
        },
      },
    },
    '/api/auth/ok': {
      get: {
        summary: 'Better Auth: health check',
        operationId: 'betterAuthOk',
        tags: ['Better Auth'],
        responses: {
          '200': json({ type: 'object' }, 'Better Auth is available'),
        },
      },
    },
    '/api/auth/get-session': {
      get: {
        summary: 'Better Auth: get current session',
        description: 'Internal Better Auth endpoint used by `resolveSession`.',
        operationId: 'betterAuthGetSession',
        tags: ['Better Auth'],
        security: bearerAuth,
        responses: {
          '200': {
            description: 'Current session and user, or empty object when unauthenticated',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    session: { $ref: '#/components/schemas/BetterAuthSession' },
                    user: { $ref: '#/components/schemas/BetterAuthUser' },
                  },
                },
              },
            },
          },
          '401': betterAuthError,
        },
      },
    },
    '/api/auth/list-sessions': {
      get: {
        summary: 'Better Auth: list sessions',
        description: 'Internal Better Auth endpoint forwarded by `/api/v1/auth/sessions`.',
        operationId: 'betterAuthListSessions',
        tags: ['Better Auth'],
        security: bearerAuth,
        responses: {
          '200': json(
            { type: 'array', items: { $ref: '#/components/schemas/BetterAuthSession' } },
            'Raw Better Auth sessions',
          ),
          '401': betterAuthError,
        },
      },
    },
    '/api/auth/revoke-session': {
      post: {
        summary: 'Better Auth: revoke a session',
        description: 'Internal Better Auth endpoint called by `/api/v1/auth/sessions/{id}`.',
        operationId: 'betterAuthRevokeSession',
        tags: ['Better Auth'],
        security: bearerAuth,
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['token'],
                properties: { token: { type: 'string', description: 'Session token to revoke.' } },
              },
            },
          },
        },
        responses: {
          '200': json({ type: 'object' }, 'Session revoked'),
          '400': betterAuthError,
          '401': betterAuthError,
        },
      },
    },
    '/api/auth/sign-out': {
      post: {
        summary: 'Better Auth: sign out',
        description: 'Internal Better Auth endpoint called by `/api/v1/auth/logout`.',
        operationId: 'betterAuthSignOut',
        tags: ['Better Auth'],
        security: bearerAuth,
        responses: {
          '200': json({ type: 'object' }, 'Signed out'),
          '401': betterAuthError,
        },
      },
    },
    '/api/auth/email-otp/send-verification-otp': {
      post: {
        summary: 'Better Auth: send verification OTP',
        description: 'Internal Better Auth endpoint forwarded by `/api/v1/auth/otp/send`. Rate limited by IP and email.',
        operationId: 'betterAuthSendVerificationOtp',
        tags: ['Better Auth'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'type'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  type: { type: 'string', enum: ['sign-in'] },
                },
              },
            },
          },
        },
        responses: {
          '200': json({ type: 'object', properties: { success: { type: 'boolean' } } }, 'OTP email dispatched'),
          '400': betterAuthError,
          '429': betterAuthError,
        },
      },
    },
    '/api/auth/sign-in/email-otp': {
      post: {
        summary: 'Better Auth: sign in with email OTP',
        description: 'Internal Better Auth endpoint forwarded by `/api/v1/auth/otp/verify`.',
        operationId: 'betterAuthSignInEmailOtp',
        tags: ['Better Auth'],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/VerifyOtpRequest' } } },
        },
        responses: {
          '200': {
            description: 'Authenticated Better Auth user',
            headers: sessionHeaders,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    user: { $ref: '#/components/schemas/BetterAuthUser' },
                    token: { type: 'string' },
                  },
                },
              },
            },
          },
          '400': betterAuthError,
          '429': betterAuthError,
        },
      },
    },
    '/api/auth/sign-in/social': {
      post: {
        summary: 'Better Auth: social sign-in',
        description: 'Internal Better Auth handler called by `/api/v1/auth/social`.',
        operationId: 'betterAuthSignInSocial',
        tags: ['Better Auth'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['provider'],
                properties: {
                  provider: { type: 'string', enum: OAuthProviderSchema.options },
                  callbackURL: { type: 'string' },
                  idToken: { type: 'object', properties: { token: { type: 'string' } } },
                },
              },
            },
          },
        },
        responses: {
          '200': json(
            {
              type: 'object',
              properties: {
                user: { $ref: '#/components/schemas/BetterAuthUser' },
                token: { type: 'string' },
              },
            },
            'Authenticated Better Auth user',
          ),
          '302': {
            description: 'Redirect to the OAuth provider',
            headers: { location: { schema: { type: 'string', format: 'uri' } } },
          },
          '400': betterAuthError,
        },
      },
    },
  },
};
