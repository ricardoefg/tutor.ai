const API_BASE = '/api';

// Estado da sessão
let sessionId: string | null = localStorage.getItem('tutor_session_id');

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

interface Session {
  id: string;
  gradeLevel: number;
  messagesRemaining: number;
  createdAt: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

interface SendMessageResult {
  message: ChatMessage;
  conversationId: string;
  tokensUsed: number;
  messagesRemaining: number;
}

interface Exercise {
  id: string;
  question: string;
  difficulty: 'facil' | 'medio' | 'dificil';
  topic: string;
  hints?: string[];
}

interface CheckAnswerResult {
  isCorrect: boolean;
  feedback: string;
  errorType?: string;
  explanation?: string;
}

interface SessionStats {
  session: Session;
  stats: {
    totalMessages: number;
    totalExercises: number;
    exercisesCorrect: number;
    exercisesWrong: number;
    topicsCovered: string[];
  };
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (sessionId) {
    headers['X-Session-Id'] = sessionId;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Erro desconhecido');
  }

  return data;
}

// ============================================
// Sessão
// ============================================

export async function createSession(gradeLevel: 7 | 8 | 9 = 7): Promise<Session> {
  const result = await request<Session>('/sessions', {
    method: 'POST',
    body: JSON.stringify({ gradeLevel }),
  });

  if (result.data) {
    sessionId = result.data.id;
    localStorage.setItem('tutor_session_id', sessionId);
  }

  return result.data!;
}

export async function getSession(): Promise<Session | null> {
  if (!sessionId) return null;

  try {
    const result = await request<Session>(`/sessions/${sessionId}`);
    return result.data || null;
  } catch {
    // Sessão inválida, limpar
    sessionId = null;
    localStorage.removeItem('tutor_session_id');
    return null;
  }
}

export async function updateGradeLevel(gradeLevel: 7 | 8 | 9): Promise<void> {
  if (!sessionId) throw new Error('Sessão não iniciada');

  await request(`/sessions/${sessionId}`, {
    method: 'PATCH',
    body: JSON.stringify({ gradeLevel }),
  });
}

export async function getSessionStats(): Promise<SessionStats | null> {
  if (!sessionId) return null;

  const result = await request<SessionStats>(`/sessions/${sessionId}/stats`);
  return result.data || null;
}

// ============================================
// Chat
// ============================================

export async function sendMessage(
  message: string,
  conversationId?: string
): Promise<SendMessageResult> {
  const result = await request<SendMessageResult>('/chat/message', {
    method: 'POST',
    body: JSON.stringify({ message, conversationId }),
  });

  return result.data!;
}

export async function getConversationHistory(
  conversationId: string
): Promise<ChatMessage[]> {
  const result = await request<{ conversationId: string; messages: ChatMessage[] }>(
    `/chat/conversations/${conversationId}`
  );

  return result.data?.messages || [];
}

export async function listConversations(): Promise<
  Array<{ id: string; title: string; updatedAt: string }>
> {
  const result = await request<Array<{ id: string; title: string; updatedAt: string }>>(
    '/chat/conversations'
  );

  return result.data || [];
}

// ============================================
// Exercícios
// ============================================

export async function generateExercise(
  topic: string,
  difficulty: 'facil' | 'medio' | 'dificil'
): Promise<Exercise> {
  const result = await request<Exercise>('/exercises/generate', {
    method: 'POST',
    body: JSON.stringify({ topic, difficulty }),
  });

  return result.data!;
}

export async function checkAnswer(
  exerciseId: string,
  answer: string
): Promise<CheckAnswerResult> {
  const result = await request<CheckAnswerResult>(`/exercises/${exerciseId}/check`, {
    method: 'POST',
    body: JSON.stringify({ answer }),
  });

  return result.data!;
}

export async function getTopics(): Promise<{ gradeLevel: number; topics: string[] }> {
  const result = await request<{ gradeLevel: number; topics: string[] }>(
    '/exercises/topics'
  );

  return result.data!;
}

// ============================================
// Utilidades
// ============================================

export function hasSession(): boolean {
  return sessionId !== null;
}

export function clearSession(): void {
  sessionId = null;
  localStorage.removeItem('tutor_session_id');
}

export { type Session, type ChatMessage, type Exercise, type SessionStats };
