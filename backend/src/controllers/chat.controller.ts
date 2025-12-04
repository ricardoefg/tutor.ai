import type { Request, Response } from 'express';
import { z } from 'zod';
import { chatService } from '../services/chat.service.js';
import { sessionService } from '../services/session.service.js';
import { Errors, asyncHandler } from '../middleware/error-handler.js';

const sendMessageSchema = z.object({
  message: z.string().min(1, 'Mensagem não pode estar vazia').max(2000, 'Mensagem muito longa'),
  conversationId: z.string().optional(),
});

const createConversationSchema = z.object({
  title: z.string().optional(),
});

/**
 * Envia uma mensagem e recebe resposta do tutor
 * POST /api/chat/message
 */
export const sendMessage = asyncHandler(async (req: Request, res: Response) => {
  const sessionId = req.headers['x-session-id'] as string;
  const body = sendMessageSchema.safeParse(req.body);

  if (!body.success) {
    throw Errors.ValidationError(body.error.errors[0]?.message || 'Dados inválidos');
  }

  const session = sessionService.getSession(sessionId);
  if (!session) {
    throw Errors.NotFound('Sessão');
  }

  // Se não houver conversationId, criar nova conversa
  let conversationId = body.data.conversationId;
  if (!conversationId) {
    conversationId = chatService.createConversation(sessionId);
  }

  // Enviar mensagem e obter resposta
  const result = await chatService.sendMessage(
    sessionId,
    conversationId,
    body.data.message,
    session.gradeLevel as 7 | 8 | 9
  );

  // Obter mensagens restantes
  const updatedSession = sessionService.getSession(sessionId);

  res.json({
    success: true,
    data: {
      ...result,
      conversationId,
      messagesRemaining: updatedSession?.messagesRemaining || 0,
    },
  });
});

/**
 * Cria uma nova conversa
 * POST /api/chat/conversations
 */
export const createConversation = asyncHandler(async (req: Request, res: Response) => {
  const sessionId = req.headers['x-session-id'] as string;
  const body = createConversationSchema.safeParse(req.body);

  if (!body.success) {
    throw Errors.ValidationError('Dados inválidos');
  }

  const conversationId = chatService.createConversation(sessionId, body.data.title);

  res.status(201).json({
    success: true,
    data: {
      id: conversationId,
      title: body.data.title || 'Nova conversa',
    },
  });
});

/**
 * Obtém histórico de uma conversa
 * GET /api/chat/conversations/:conversationId
 */
export const getConversation = asyncHandler(async (req: Request, res: Response) => {
  const { conversationId } = req.params;

  const messages = chatService.getConversationHistory(conversationId);

  res.json({
    success: true,
    data: {
      conversationId,
      messages,
    },
  });
});

/**
 * Lista conversas da sessão
 * GET /api/chat/conversations
 */
export const listConversations = asyncHandler(async (req: Request, res: Response) => {
  const sessionId = req.headers['x-session-id'] as string;

  const conversations = chatService.getSessionConversations(sessionId);

  res.json({
    success: true,
    data: conversations,
  });
});
