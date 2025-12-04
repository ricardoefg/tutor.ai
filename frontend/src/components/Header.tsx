import { GraduationCap, MessageCircle, BarChart2 } from 'lucide-react';
import type { Session } from '../services/api';

interface HeaderProps {
  session: Session | null;
  onShowStats?: () => void;
}

export function Header({ session, onShowStats }: HeaderProps) {
  return (
    <header className="bg-white shadow-sm border-b border-gray-100">
      <div className="max-w-4xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo e Nome */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">Tutor.ai</h1>
              <p className="text-xs text-gray-500">Explicador de Matemática</p>
            </div>
          </div>

          {/* Info da Sessão */}
          {session && (
            <div className="flex items-center gap-4">
              {/* Mensagens restantes */}
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <MessageCircle className="w-4 h-4" />
                <span>
                  <strong>{session.messagesRemaining}</strong> mensagens restantes
                </span>
              </div>

              {/* Ano */}
              <div className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm font-medium">
                {session.gradeLevel}.º ano
              </div>

              {/* Botão stats */}
              {onShowStats && (
                <button
                  onClick={onShowStats}
                  className="p-2 text-gray-500 hover:text-primary-600 hover:bg-gray-100 rounded-lg transition-colors"
                  title="Ver estatísticas"
                >
                  <BarChart2 className="w-5 h-5" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
