import { useState, useEffect, useRef } from 'react';
import {
  ChatMessage,
  ChatInput,
  Header,
  WelcomeScreen,
} from './components';
import {
  createSession,
  getSession,
  sendMessage,
  type Session,
  type ChatMessage as ChatMessageType,
} from './services/api';

// Mensagem de boas-vindas do tutor
const WELCOME_MESSAGE: ChatMessageType = {
  id: 'welcome',
  role: 'assistant',
  content: `Olá! 👋 Sou o **Tutor.ai**, o teu explicador de matemática!

Estou aqui para te ajudar com:
- Dúvidas de matemática do 3.º ciclo
- Explicações passo a passo
- Exercícios para praticar

**Como posso ajudar-te hoje?** Por exemplo, podes perguntar:
- "Não percebo equações do 1.º grau"
- "Como resolvo sistemas de equações?"
- "Explica-me o teorema de Pitágoras"`,
  createdAt: new Date().toISOString(),
};

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [messages, setMessages] = useState<ChatMessageType[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Carregar sessão existente
  useEffect(() => {
    async function loadSession() {
      try {
        const existingSession = await getSession();
        if (existingSession) {
          setSession(existingSession);
          setMessages([WELCOME_MESSAGE]);
        }
      } catch {
        // Sem sessão, mostra welcome screen
      } finally {
        setLoading(false);
      }
    }

    loadSession();
  }, []);

  // Scroll automático para última mensagem
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Iniciar nova sessão
  const handleStart = async (gradeLevel: 7 | 8 | 9) => {
    setLoading(true);
    setError(null);

    try {
      const newSession = await createSession(gradeLevel);
      setSession(newSession);
      setMessages([WELCOME_MESSAGE]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao iniciar sessão');
    } finally {
      setLoading(false);
    }
  };

  // Enviar mensagem
  const handleSendMessage = async (content: string) => {
    if (!session) return;

    // Adicionar mensagem do utilizador imediatamente
    const userMessage: ChatMessageType = {
      id: `user-${Date.now()}`,
      role: 'user',
      content,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setSending(true);
    setError(null);

    try {
      const result = await sendMessage(content, conversationId || undefined);

      // Guardar conversationId
      if (!conversationId) {
        setConversationId(result.conversationId);
      }

      // Adicionar resposta do assistente
      setMessages((prev) => [...prev, result.message]);

      // Atualizar sessão com mensagens restantes
      setSession((prev) =>
        prev ? { ...prev, messagesRemaining: result.messagesRemaining } : null
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao enviar mensagem');

      // Adicionar mensagem de erro
      const errorMessage: ChatMessageType = {
        id: `error-${Date.now()}`,
        role: 'assistant',
        content: `😔 Desculpa, ocorreu um erro: ${err instanceof Error ? err.message : 'Erro desconhecido'}. Tenta novamente!`,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setSending(false);
    }
  };

  // Loading inicial
  if (loading && !session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">A carregar...</p>
        </div>
      </div>
    );
  }

  // Welcome screen se não houver sessão
  if (!session) {
    return <WelcomeScreen onStart={handleStart} loading={loading} />;
  }

  // Interface de chat
  return (
    <div className="min-h-screen flex flex-col">
      <Header session={session} />

      {/* Área de chat */}
      <main className="flex-1 overflow-hidden">
        <div className="max-w-4xl mx-auto h-full flex flex-col">
          {/* Mensagens */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}

            {/* Indicador de digitação */}
            {sending && (
              <div className="flex items-center gap-2 text-gray-500">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
                <span className="text-sm">A pensar...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Erro */}
          {error && (
            <div className="px-4 py-2 bg-red-50 border-t border-red-200">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {/* Input */}
          <div className="p-4 bg-gradient-to-t from-white to-transparent">
            <ChatInput
              onSend={handleSendMessage}
              loading={sending}
              disabled={session.messagesRemaining <= 0}
              placeholder={
                session.messagesRemaining <= 0
                  ? 'Limite diário atingido. Volta amanhã!'
                  : 'Escreve a tua dúvida de matemática...'
              }
            />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
