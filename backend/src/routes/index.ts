import { Router } from 'express';
import {
  createSession,
  getSession,
  updateSession,
  getSessionStats,
} from '../controllers/session.controller.js';
import {
  sendMessage,
  createConversation,
  getConversation,
  listConversations,
} from '../controllers/chat.controller.js';
import {
  generateExercise,
  checkAnswer,
  getTopics,
} from '../controllers/exercise.controller.js';
import {
  sessionMiddleware,
  dailyLimitMiddleware,
  chatRateLimiter,
} from '../middleware/rate-limiter.js';

const router = Router();

// ============================================
// Rotas de Sessão
// ============================================

// Criar sessão (não precisa de autenticação)
router.post('/sessions', createSession);

// Obter sessão
router.get('/sessions/:sessionId', getSession);

// Atualizar sessão
router.patch('/sessions/:sessionId', updateSession);

// Estatísticas da sessão
router.get('/sessions/:sessionId/stats', getSessionStats);

// ============================================
// Rotas de Chat (requerem sessão)
// ============================================

// Enviar mensagem (com rate limiting e limite diário)
router.post(
  '/chat/message',
  sessionMiddleware,
  dailyLimitMiddleware,
  chatRateLimiter,
  sendMessage
);

// Criar conversa
router.post('/chat/conversations', sessionMiddleware, createConversation);

// Listar conversas
router.get('/chat/conversations', sessionMiddleware, listConversations);

// Obter conversa específica
router.get('/chat/conversations/:conversationId', sessionMiddleware, getConversation);

// ============================================
// Rotas de Exercícios (requerem sessão)
// ============================================

// Gerar exercício
router.post('/exercises/generate', sessionMiddleware, chatRateLimiter, generateExercise);

// Verificar resposta
router.post('/exercises/:exerciseId/check', sessionMiddleware, checkAnswer);

// Listar tópicos
router.get('/exercises/topics', sessionMiddleware, getTopics);

// ============================================
// Rota de Health Check
// ============================================

router.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'Tutor.ai API',
    version: '1.0.0',
  });
});

export { router };
