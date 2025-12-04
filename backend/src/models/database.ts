import Database from 'better-sqlite3';
import { config } from '../config/index.js';
import path from 'path';
import fs from 'fs';

// Garantir que o diretório da base de dados existe
const dbDir = path.dirname(config.database.path);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

export const db = new Database(config.database.path);

// Configurações de performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Inicializar schema
export function initializeDatabase(): void {
  db.exec(`
    -- Tabela de sessões (utilizadores anónimos no MVP)
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      last_active DATETIME DEFAULT CURRENT_TIMESTAMP,
      grade_level INTEGER DEFAULT 7,
      messages_today INTEGER DEFAULT 0,
      last_message_date DATE DEFAULT (date('now'))
    );

    -- Tabela de conversas
    CREATE TABLE IF NOT EXISTS conversations (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL,
      title TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      topic TEXT,
      FOREIGN KEY (session_id) REFERENCES sessions(id)
    );

    -- Tabela de mensagens
    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      conversation_id TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
      content TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      tokens_used INTEGER DEFAULT 0,
      FOREIGN KEY (conversation_id) REFERENCES conversations(id)
    );

    -- Tabela de exercícios gerados
    CREATE TABLE IF NOT EXISTS exercises (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL,
      conversation_id TEXT,
      topic TEXT NOT NULL,
      difficulty TEXT NOT NULL CHECK (difficulty IN ('facil', 'medio', 'dificil')),
      question TEXT NOT NULL,
      correct_answer TEXT NOT NULL,
      explanation TEXT,
      user_answer TEXT,
      is_correct INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      answered_at DATETIME,
      FOREIGN KEY (session_id) REFERENCES sessions(id),
      FOREIGN KEY (conversation_id) REFERENCES conversations(id)
    );

    -- Índices para performance
    CREATE INDEX IF NOT EXISTS idx_conversations_session ON conversations(session_id);
    CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id);
    CREATE INDEX IF NOT EXISTS idx_exercises_session ON exercises(session_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_last_message ON sessions(last_message_date);
  `);

  console.log('✅ Base de dados inicializada');
}

// Tipos TypeScript para os modelos
export interface Session {
  id: string;
  created_at: string;
  last_active: string;
  grade_level: number;
  messages_today: number;
  last_message_date: string;
}

export interface Conversation {
  id: string;
  session_id: string;
  title: string | null;
  created_at: string;
  updated_at: string;
  topic: string | null;
}

export interface Message {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  created_at: string;
  tokens_used: number;
}

export interface Exercise {
  id: string;
  session_id: string;
  conversation_id: string | null;
  topic: string;
  difficulty: 'facil' | 'medio' | 'dificil';
  question: string;
  correct_answer: string;
  explanation: string | null;
  user_answer: string | null;
  is_correct: number | null;
  created_at: string;
  answered_at: string | null;
}
