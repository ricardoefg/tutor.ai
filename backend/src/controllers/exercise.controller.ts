import type { Request, Response } from 'express';
import { z } from 'zod';
import { chatService } from '../services/chat.service.js';
import { sessionService } from '../services/session.service.js';
import { CURRICULUM_TOPICS } from '../services/ai/prompts/math-tutor.js';
import { Errors, asyncHandler } from '../middleware/error-handler.js';

const generateExerciseSchema = z.object({
  topic: z.string().min(1, 'Tópico é obrigatório'),
  difficulty: z.enum(['facil', 'medio', 'dificil']),
});

const checkAnswerSchema = z.object({
  answer: z.string().min(1, 'Resposta não pode estar vazia'),
});

/**
 * Gera um novo exercício
 * POST /api/exercises/generate
 */
export const generateExercise = asyncHandler(async (req: Request, res: Response) => {
  const sessionId = req.headers['x-session-id'] as string;
  const body = generateExerciseSchema.safeParse(req.body);

  if (!body.success) {
    throw Errors.ValidationError(body.error.errors[0]?.message || 'Dados inválidos');
  }

  const session = sessionService.getSession(sessionId);
  if (!session) {
    throw Errors.NotFound('Sessão');
  }

  const exercise = await chatService.generateExercise(
    sessionId,
    body.data.topic,
    body.data.difficulty,
    session.gradeLevel as 7 | 8 | 9
  );

  res.status(201).json({
    success: true,
    data: exercise,
    message: getEncouragingMessage(body.data.difficulty),
  });
});

/**
 * Verifica resposta a um exercício
 * POST /api/exercises/:exerciseId/check
 */
export const checkAnswer = asyncHandler(async (req: Request, res: Response) => {
  const { exerciseId } = req.params;
  const body = checkAnswerSchema.safeParse(req.body);

  if (!body.success) {
    throw Errors.ValidationError('Resposta é obrigatória');
  }

  const result = await chatService.checkExerciseAnswer(exerciseId, body.data.answer);

  res.json({
    success: true,
    data: result,
    message: result.isCorrect
      ? getSuccessMessage()
      : getEncouragementMessage(),
  });
});

/**
 * Lista tópicos disponíveis para o ano
 * GET /api/exercises/topics
 */
export const getTopics = asyncHandler(async (req: Request, res: Response) => {
  const sessionId = req.headers['x-session-id'] as string;

  const session = sessionService.getSession(sessionId);
  if (!session) {
    throw Errors.NotFound('Sessão');
  }

  const gradeLevel = session.gradeLevel as 7 | 8 | 9;
  const topics = CURRICULUM_TOPICS[gradeLevel];

  res.json({
    success: true,
    data: {
      gradeLevel,
      topics,
    },
  });
});

// Mensagens de encorajamento
function getEncouragingMessage(difficulty: string): string {
  const messages: Record<string, string[]> = {
    facil: [
      'Vamos começar com algo tranquilo! 🎯',
      'Um exercício para aquecer! 💪',
      'Pronto para um desafio leve?',
    ],
    medio: [
      'Um desafio interessante para ti! 🧩',
      'Vamos ver o que consegues! 🚀',
      'Este vai exigir um pouco mais de atenção!',
    ],
    dificil: [
      'Um verdadeiro desafio! Confiamos em ti! 🏆',
      'Este vai testar os teus conhecimentos! 🎓',
      'Preparado para um desafio a sério? 💎',
    ],
  };

  const list = messages[difficulty] || messages['medio'];
  return list[Math.floor(Math.random() * list.length)];
}

function getSuccessMessage(): string {
  const messages = [
    'Excelente! Acertaste! 🎉',
    'Muito bem! Continua assim! ⭐',
    'Perfeito! Estás a ir muito bem! 🏆',
    'Correto! Parabéns! 👏',
    'Isso mesmo! Boa! 💪',
  ];
  return messages[Math.floor(Math.random() * messages.length)];
}

function getEncouragementMessage(): string {
  const messages = [
    'Não te preocupes! Errar faz parte da aprendizagem. 📚',
    'Quase! Vamos ver onde podes melhorar. 🔍',
    'Boa tentativa! Vamos rever juntos. 🤝',
    'Não desistas! Cada erro é uma oportunidade. 💡',
  ];
  return messages[Math.floor(Math.random() * messages.length)];
}
