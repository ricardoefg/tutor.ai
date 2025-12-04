import rateLimit from 'express-rate-limit';
import type { Request, Response, NextFunction } from 'express';
import { sessionService } from '../services/session.service.js';
import { config } from '../config/index.js';

/**
 * Rate limiter global por IP
 * Previne abuse mesmo sem sessão
 */
export const globalRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  max: 30, // 30 requests por minuto
  message: {
    error: 'Demasiados pedidos. Espera um momento antes de tentar novamente.',
    code: 'RATE_LIMIT_EXCEEDED',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Rate limiter para chat (mais restritivo)
 */
export const chatRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  max: 10, // 10 mensagens por minuto
  message: {
    error: 'Estás a enviar mensagens muito depressa. Calma! 😊',
    code: 'CHAT_RATE_LIMIT_EXCEEDED',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Middleware para verificar limite diário de mensagens por sessão
 */
export function dailyLimitMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const sessionId = req.headers['x-session-id'] as string;

  if (!sessionId) {
    res.status(401).json({
      error: 'Sessão não fornecida',
      code: 'SESSION_REQUIRED',
    });
    return;
  }

  const check = sessionService.canSendMessage(sessionId);

  if (!check.allowed) {
    res.status(429).json({
      error: check.reason,
      code: 'DAILY_LIMIT_EXCEEDED',
      limit: config.limits.dailyMessages,
    });
    return;
  }

  next();
}

/**
 * Middleware para validar sessão
 */
export function sessionMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const sessionId = req.headers['x-session-id'] as string;

  if (!sessionId) {
    res.status(401).json({
      error: 'Sessão não fornecida. Cria uma sessão primeiro.',
      code: 'SESSION_REQUIRED',
    });
    return;
  }

  const session = sessionService.getSession(sessionId);

  if (!session) {
    res.status(401).json({
      error: 'Sessão inválida ou expirada',
      code: 'INVALID_SESSION',
    });
    return;
  }

  // Adicionar sessão ao request para uso posterior
  (req as any).session = session;
  next();
}
