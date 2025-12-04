import { v4 as uuidv4 } from 'uuid';
import { db } from '../models/database.js';
import { aiManager, type AIMessage } from './ai/index.js';
import {
  getSystemPrompt,
  getExercisePrompt,
  getCorrectionPrompt,
  type TutorContext,
} from './ai/prompts/math-tutor.js';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export interface SendMessageResult {
  message: ChatMessage;
  tokensUsed: number;
}

export interface GeneratedExercise {
  id: string;
  question: string;
  difficulty: 'facil' | 'medio' | 'dificil';
  topic: string;
  hints?: string[];
}

export class ChatService {
  /**
   * Envia uma mensagem e obtém resposta do tutor
   */
  async sendMessage(
    sessionId: string,
    conversationId: string,
    userMessage: string,
    gradeLevel: 7 | 8 | 9 = 7
  ): Promise<SendMessageResult> {
    // Guardar mensagem do utilizador
    const userMsgId = uuidv4();
    db.prepare(`
      INSERT INTO messages (id, conversation_id, role, content)
      VALUES (?, ?, 'user', ?)
    `).run(userMsgId, conversationId, userMessage);

    // Obter histórico da conversa
    const history = db
      .prepare(
        `
      SELECT role, content FROM messages
      WHERE conversation_id = ?
      ORDER BY created_at ASC
      LIMIT 20
    `
      )
      .all(conversationId) as Array<{ role: string; content: string }>;

    // Construir contexto para o prompt
    const context: TutorContext = {
      gradeLevel,
      conversationHistory: history,
    };

    // Preparar mensagens para a IA
    const messages: AIMessage[] = [
      { role: 'system', content: getSystemPrompt(context) },
      ...history.map((msg) => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content,
      })),
    ];

    // Obter resposta da IA
    const result = await aiManager.complete({ messages });

    // Guardar resposta do assistente
    const assistantMsgId = uuidv4();
    db.prepare(`
      INSERT INTO messages (id, conversation_id, role, content, tokens_used)
      VALUES (?, ?, 'assistant', ?, ?)
    `).run(assistantMsgId, conversationId, result.content, result.tokensUsed.total);

    // Atualizar conversa
    db.prepare(`
      UPDATE conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = ?
    `).run(conversationId);

    // Atualizar contagem de mensagens da sessão
    this.incrementMessageCount(sessionId);

    return {
      message: {
        id: assistantMsgId,
        role: 'assistant',
        content: result.content,
        createdAt: new Date().toISOString(),
      },
      tokensUsed: result.tokensUsed.total,
    };
  }

  /**
   * Cria uma nova conversa
   */
  createConversation(sessionId: string, title?: string): string {
    const conversationId = uuidv4();
    db.prepare(`
      INSERT INTO conversations (id, session_id, title)
      VALUES (?, ?, ?)
    `).run(conversationId, sessionId, title || 'Nova conversa');

    return conversationId;
  }

  /**
   * Obtém histórico de uma conversa
   */
  getConversationHistory(conversationId: string): ChatMessage[] {
    const messages = db
      .prepare(
        `
      SELECT id, role, content, created_at as createdAt
      FROM messages
      WHERE conversation_id = ?
      ORDER BY created_at ASC
    `
      )
      .all(conversationId) as ChatMessage[];

    return messages;
  }

  /**
   * Lista conversas de uma sessão
   */
  getSessionConversations(
    sessionId: string
  ): Array<{ id: string; title: string; updatedAt: string }> {
    return db
      .prepare(
        `
      SELECT id, title, updated_at as updatedAt
      FROM conversations
      WHERE session_id = ?
      ORDER BY updated_at DESC
    `
      )
      .all(sessionId) as Array<{ id: string; title: string; updatedAt: string }>;
  }

  /**
   * Gera um exercício
   */
  async generateExercise(
    sessionId: string,
    topic: string,
    difficulty: 'facil' | 'medio' | 'dificil',
    gradeLevel: 7 | 8 | 9
  ): Promise<GeneratedExercise> {
    const prompt = getExercisePrompt(gradeLevel, topic, difficulty);

    const result = await aiManager.complete({
      messages: [
        {
          role: 'system',
          content:
            'És um gerador de exercícios de matemática. Responde sempre em JSON válido.',
        },
        { role: 'user', content: prompt },
      ],
      temperature: 0.8, // Mais variação nos exercícios
    });

    // Parse do JSON da resposta
    let exerciseData;
    try {
      // Extrair JSON da resposta (pode vir com texto extra)
      const jsonMatch = result.content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('JSON não encontrado na resposta');
      }
      exerciseData = JSON.parse(jsonMatch[0]);
    } catch {
      throw new Error('Erro ao processar exercício gerado');
    }

    // Guardar exercício na base de dados
    const exerciseId = uuidv4();
    db.prepare(`
      INSERT INTO exercises (id, session_id, topic, difficulty, question, correct_answer, explanation)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      exerciseId,
      sessionId,
      topic,
      difficulty,
      exerciseData.question,
      exerciseData.correct_answer,
      exerciseData.explanation
    );

    return {
      id: exerciseId,
      question: exerciseData.question,
      difficulty,
      topic,
      hints: exerciseData.hints,
    };
  }

  /**
   * Verifica resposta a um exercício
   */
  async checkExerciseAnswer(
    exerciseId: string,
    studentAnswer: string
  ): Promise<{
    isCorrect: boolean;
    feedback: string;
    errorType?: string;
    explanation?: string;
  }> {
    // Obter exercício
    const exercise = db
      .prepare('SELECT * FROM exercises WHERE id = ?')
      .get(exerciseId) as {
      question: string;
      correct_answer: string;
    } | null;

    if (!exercise) {
      throw new Error('Exercício não encontrado');
    }

    const prompt = getCorrectionPrompt(
      exercise.question,
      exercise.correct_answer,
      studentAnswer
    );

    const result = await aiManager.complete({
      messages: [
        {
          role: 'system',
          content: 'És um corretor de exercícios. Responde sempre em JSON válido.',
        },
        { role: 'user', content: prompt },
      ],
      temperature: 0.3, // Mais consistência na correção
    });

    // Parse do JSON
    let correctionData;
    try {
      const jsonMatch = result.content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('JSON não encontrado');
      }
      correctionData = JSON.parse(jsonMatch[0]);
    } catch {
      throw new Error('Erro ao processar correção');
    }

    // Atualizar exercício com resposta do aluno
    db.prepare(`
      UPDATE exercises
      SET user_answer = ?, is_correct = ?, answered_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(studentAnswer, correctionData.is_correct ? 1 : 0, exerciseId);

    return {
      isCorrect: correctionData.is_correct,
      feedback: correctionData.feedback,
      errorType: correctionData.error_type,
      explanation: correctionData.error_explanation,
    };
  }

  /**
   * Incrementa contador de mensagens diárias
   */
  private incrementMessageCount(sessionId: string): void {
    const today = new Date().toISOString().split('T')[0];

    // Verificar se é um novo dia
    const session = db
      .prepare('SELECT last_message_date, messages_today FROM sessions WHERE id = ?')
      .get(sessionId) as { last_message_date: string; messages_today: number } | null;

    if (session && session.last_message_date !== today) {
      // Novo dia, reset contador
      db.prepare(`
        UPDATE sessions
        SET messages_today = 1, last_message_date = ?, last_active = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(today, sessionId);
    } else {
      // Mesmo dia, incrementar
      db.prepare(`
        UPDATE sessions
        SET messages_today = messages_today + 1, last_active = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(sessionId);
    }
  }
}

export const chatService = new ChatService();
