import type { Request, Response, NextFunction } from 'express';
import { config } from '../config/index.js';

export interface AppError extends Error {
  statusCode?: number;
  code?: string;
  isOperational?: boolean;
}

/**
 * Classe para erros da aplicação
 */
export class ApiError extends Error implements AppError {
  statusCode: number;
  code: string;
  isOperational: boolean;

  constructor(
    message: string,
    statusCode: number = 500,
    code: string = 'INTERNAL_ERROR'
  ) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Erros comuns pré-definidos
 */
export const Errors = {
  NotFound: (resource: string = 'Recurso') =>
    new ApiError(`${resource} não encontrado`, 404, 'NOT_FOUND'),

  BadRequest: (message: string = 'Pedido inválido') =>
    new ApiError(message, 400, 'BAD_REQUEST'),

  Unauthorized: (message: string = 'Não autorizado') =>
    new ApiError(message, 401, 'UNAUTHORIZED'),

  RateLimited: (message: string = 'Limite de pedidos excedido') =>
    new ApiError(message, 429, 'RATE_LIMITED'),

  AIServiceError: (message: string = 'Erro no serviço de IA') =>
    new ApiError(message, 503, 'AI_SERVICE_ERROR'),

  ValidationError: (message: string) =>
    new ApiError(message, 422, 'VALIDATION_ERROR'),
};

/**
 * Middleware de tratamento de erros
 */
export function errorHandler(
  err: AppError,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Log do erro (apenas em desenvolvimento ou se for erro não operacional)
  if (config.isDev || !err.isOperational) {
    console.error('❌ Erro:', {
      message: err.message,
      code: err.code,
      stack: err.stack,
      path: req.path,
      method: req.method,
    });
  }

  // Erros específicos do OpenAI
  if (err.message?.includes('OpenAI') || err.message?.includes('API')) {
    res.status(503).json({
      error: 'O serviço de IA está temporariamente indisponível. Tenta novamente.',
      code: 'AI_SERVICE_ERROR',
    });
    return;
  }

  // Resposta ao cliente
  const statusCode = err.statusCode || 500;
  const response: Record<string, unknown> = {
    error: err.isOperational ? err.message : 'Ocorreu um erro inesperado',
    code: err.code || 'INTERNAL_ERROR',
  };

  // Em desenvolvimento, incluir stack trace
  if (config.isDev) {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
}

/**
 * Middleware para rotas não encontradas
 */
export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    error: `Rota ${req.method} ${req.path} não encontrada`,
    code: 'ROUTE_NOT_FOUND',
  });
}

/**
 * Wrapper para async handlers
 */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
