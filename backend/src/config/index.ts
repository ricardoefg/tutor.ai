import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.string().default('3001'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),

  // OpenAI
  OPENAI_API_KEY: z.string().min(1, 'OPENAI_API_KEY é obrigatória'),
  OPENAI_MODEL: z.string().default('gpt-3.5-turbo'),

  // Limites
  DAILY_MESSAGE_LIMIT: z.string().default('50'),
  MAX_TOKENS_PER_REQUEST: z.string().default('2000'),

  // Base de dados
  DATABASE_PATH: z.string().default('./data/tutor.db'),

  // Segurança
  JWT_SECRET: z.string().default('dev-secret-change-in-production'),
  SESSION_EXPIRY_HOURS: z.string().default('24'),

  // CORS
  FRONTEND_URL: z.string().default('http://localhost:5173'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Erro de configuração:', parsed.error.format());
  process.exit(1);
}

export const config = {
  port: parseInt(parsed.data.PORT, 10),
  nodeEnv: parsed.data.NODE_ENV,
  isDev: parsed.data.NODE_ENV === 'development',
  isProd: parsed.data.NODE_ENV === 'production',

  openai: {
    apiKey: parsed.data.OPENAI_API_KEY,
    model: parsed.data.OPENAI_MODEL,
    maxTokens: parseInt(parsed.data.MAX_TOKENS_PER_REQUEST, 10),
  },

  limits: {
    dailyMessages: parseInt(parsed.data.DAILY_MESSAGE_LIMIT, 10),
  },

  database: {
    path: parsed.data.DATABASE_PATH,
  },

  security: {
    jwtSecret: parsed.data.JWT_SECRET,
    sessionExpiryHours: parseInt(parsed.data.SESSION_EXPIRY_HOURS, 10),
  },

  cors: {
    frontendUrl: parsed.data.FRONTEND_URL,
  },
} as const;

export type Config = typeof config;
