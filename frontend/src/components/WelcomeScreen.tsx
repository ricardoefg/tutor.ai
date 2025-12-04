import { useState } from 'react';
import { GraduationCap, Sparkles, Calculator, BookOpen, Lightbulb } from 'lucide-react';
import { GradeSelector } from './GradeSelector';

interface WelcomeScreenProps {
  onStart: (gradeLevel: 7 | 8 | 9) => void;
  loading?: boolean;
}

export function WelcomeScreen({ onStart, loading = false }: WelcomeScreenProps) {
  const [selectedGrade, setSelectedGrade] = useState<7 | 8 | 9>(7);

  const features = [
    {
      icon: Calculator,
      title: 'Explicações passo a passo',
      description: 'Cada problema é explicado de forma clara e organizada',
    },
    {
      icon: Lightbulb,
      title: 'Exercícios personalizados',
      description: 'Pratica com exercícios adaptados ao teu nível',
    },
    {
      icon: BookOpen,
      title: 'Currículo português',
      description: 'Conteúdos alinhados com o 3.º ciclo em Portugal',
    },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-lg w-full">
        {/* Logo e Título */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-500 to-purple-600 mb-4 shadow-xl">
            <GraduationCap className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Bem-vindo ao Tutor.ai
          </h1>
          <p className="text-gray-600">
            O teu explicador de matemática com inteligência artificial
          </p>
        </div>

        {/* Card Principal */}
        <div className="card mb-6">
          {/* Features */}
          <div className="space-y-4 mb-6">
            {features.map((feature, index) => (
              <div key={index} className="flex items-start gap-3">
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center">
                  <feature.icon className="w-5 h-5 text-primary-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-800">{feature.title}</h3>
                  <p className="text-sm text-gray-500">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Separador */}
          <div className="border-t border-gray-100 my-6" />

          {/* Seleção de Ano */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Em que ano estás?
            </label>
            <GradeSelector
              selectedGrade={selectedGrade}
              onSelect={setSelectedGrade}
              disabled={loading}
            />
          </div>

          {/* Botão Começar */}
          <button
            onClick={() => onStart(selectedGrade)}
            disabled={loading}
            className="w-full btn-primary py-3 text-lg flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                A iniciar...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Começar a aprender
              </>
            )}
          </button>
        </div>

        {/* Footer */}
        <p className="text-center text-sm text-gray-500">
          50 mensagens grátis por dia
        </p>
      </div>
    </div>
  );
}
