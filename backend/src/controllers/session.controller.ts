import type { Request, Response } from 'express';
import { z } from 'zod';
import { sessionService } from '../services/session.service.js';
import { Errors, asyncHandler } from '../middleware/error-handler.js';

const createSessionSchema = z.object({
  gradeLevel: z.union([z.literal(7), z.literal(8), z.literal(9)]).optional(),
});

const updateGradeLevelSchema = z.object({
  gradeLevel: z.union([z.literal(7), z.literal(8), z.literal(9)]),
});

/**
 * Cria uma nova sessão
 * POST /api/sessions
 */
export const createSession = asyncHandler(async (req: Request, res: Response) => {
  const body = createSessionSchema.safeParse(req.body);

  if (!body.success) {
    throw Errors.ValidationError('Nível de escolaridade inválido. Usa 7, 8 ou 9.');
  }

  const session = sessionService.createSession(body.data.gradeLevel || 7);

  res.status(201).json({
    success: true,
    data: session,
    message: `Olá! Sou o Tutor.ai, o teu explicador de matemática do ${session.gradeLevel}.º ano. Em que posso ajudar-te hoje?`,
  });
});

/**
 * Obtém informação da sessão
 * GET /api/sessions/:sessionId
 */
export const getSession = asyncHandler(async (req: Request, res: Response) => {
  const { sessionId } = req.params;

  const session = sessionService.getSession(sessionId);

  if (!session) {
    throw Errors.NotFound('Sessão');
  }

  res.json({
    success: true,
    data: session,
  });
});

/**
 * Atualiza o nível de escolaridade
 * PATCH /api/sessions/:sessionId
 */
export const updateSession = asyncHandler(async (req: Request, res: Response) => {
  const { sessionId } = req.params;
  const body = updateGradeLevelSchema.safeParse(req.body);

  if (!body.success) {
    throw Errors.ValidationError('Nível de escolaridade inválido. Usa 7, 8 ou 9.');
  }

  const updated = sessionService.updateGradeLevel(sessionId, body.data.gradeLevel);

  if (!updated) {
    throw Errors.NotFound('Sessão');
  }

  res.json({
    success: true,
    message: `Nível atualizado para ${body.data.gradeLevel}.º ano. Vou adaptar as explicações!`,
  });
});

/**
 * Obtém estatísticas da sessão
 * GET /api/sessions/:sessionId/stats
 */
export const getSessionStats = asyncHandler(async (req: Request, res: Response) => {
  const { sessionId } = req.params;

  const session = sessionService.getSession(sessionId);
  if (!session) {
    throw Errors.NotFound('Sessão');
  }

  const stats = sessionService.getSessionStats(sessionId);

  res.json({
    success: true,
    data: {
      session,
      stats,
    },
  });
});
