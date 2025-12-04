import { v4 as uuidv4 } from 'uuid';
import { db, type Session } from '../models/database.js';
import { config } from '../config/index.js';

export interface SessionInfo {
  id: string;
  gradeLevel: number;
  messagesRemaining: number;
  createdAt: string;
}

export class SessionService {
  /**
   * Cria uma nova sessão
   */
  createSession(gradeLevel: 7 | 8 | 9 = 7): SessionInfo {
    const sessionId = uuidv4();

    db.prepare(`
      INSERT INTO sessions (id, grade_level)
      VALUES (?, ?)
    `).run(sessionId, gradeLevel);

    return {
      id: sessionId,
      gradeLevel,
      messagesRemaining: config.limits.dailyMessages,
      createdAt: new Date().toISOString(),
    };
  }

  /**
   * Obtém informação de uma sessão
   */
  getSession(sessionId: string): SessionInfo | null {
    const session = db
      .prepare('SELECT * FROM sessions WHERE id = ?')
      .get(sessionId) as Session | null;

    if (!session) {
      return null;
    }

    const today = new Date().toISOString().split('T')[0];
    const messagesToday =
      session.last_message_date === today ? session.messages_today : 0;

    return {
      id: session.id,
      gradeLevel: session.grade_level,
      messagesRemaining: Math.max(0, config.limits.dailyMessages - messagesToday),
      createdAt: session.created_at,
    };
  }

  /**
   * Verifica se a sessão pode enviar mensagens
   */
  canSendMessage(sessionId: string): { allowed: boolean; reason?: string } {
    const session = this.getSession(sessionId);

    if (!session) {
      return { allowed: false, reason: 'Sessão não encontrada' };
    }

    if (session.messagesRemaining <= 0) {
      return {
        allowed: false,
        reason: `Limite diário de ${config.limits.dailyMessages} mensagens atingido. Volta amanhã!`,
      };
    }

    return { allowed: true };
  }

  /**
   * Atualiza o nível de escolaridade da sessão
   */
  updateGradeLevel(sessionId: string, gradeLevel: 7 | 8 | 9): boolean {
    const result = db
      .prepare('UPDATE sessions SET grade_level = ? WHERE id = ?')
      .run(gradeLevel, sessionId);

    return result.changes > 0;
  }

  /**
   * Obtém estatísticas de uso da sessão
   */
  getSessionStats(sessionId: string): {
    totalMessages: number;
    totalExercises: number;
    exercisesCorrect: number;
    exercisesWrong: number;
    topicsCovered: string[];
  } {
    const messageCount = db
      .prepare(
        `
      SELECT COUNT(*) as count FROM messages m
      JOIN conversations c ON m.conversation_id = c.id
      WHERE c.session_id = ? AND m.role = 'user'
    `
      )
      .get(sessionId) as { count: number };

    const exerciseStats = db
      .prepare(
        `
      SELECT
        COUNT(*) as total,
        SUM(CASE WHEN is_correct = 1 THEN 1 ELSE 0 END) as correct,
        SUM(CASE WHEN is_correct = 0 THEN 1 ELSE 0 END) as wrong
      FROM exercises
      WHERE session_id = ? AND is_correct IS NOT NULL
    `
      )
      .get(sessionId) as { total: number; correct: number; wrong: number };

    const topics = db
      .prepare(
        `
      SELECT DISTINCT topic FROM exercises
      WHERE session_id = ?
    `
      )
      .all(sessionId) as Array<{ topic: string }>;

    return {
      totalMessages: messageCount.count,
      totalExercises: exerciseStats.total,
      exercisesCorrect: exerciseStats.correct || 0,
      exercisesWrong: exerciseStats.wrong || 0,
      topicsCovered: topics.map((t) => t.topic),
    };
  }

  /**
   * Limpa sessões antigas (manutenção)
   */
  cleanupOldSessions(daysOld: number = 30): number {
    const result = db
      .prepare(
        `
      DELETE FROM sessions
      WHERE last_active < datetime('now', '-' || ? || ' days')
    `
      )
      .run(daysOld);

    return result.changes;
  }
}

export const sessionService = new SessionService();
