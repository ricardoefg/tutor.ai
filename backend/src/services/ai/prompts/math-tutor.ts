/**
 * Prompts especializados para o Tutor de Matemática
 * Alinhados com o currículo português do 3.º ciclo (7.º ao 9.º ano)
 */

export interface TutorContext {
  gradeLevel: 7 | 8 | 9;
  topic?: string;
  conversationHistory?: Array<{ role: string; content: string }>;
}

/**
 * Tópicos do currículo português de matemática por ano
 */
export const CURRICULUM_TOPICS = {
  7: [
    'Números inteiros e operações',
    'Números racionais',
    'Potências de expoente natural',
    'Raiz quadrada e raiz cúbica',
    'Proporcionalidade direta',
    'Equações do 1.º grau',
    'Triângulos e quadriláteros',
    'Semelhança de triângulos',
    'Áreas e perímetros',
    'Organização e tratamento de dados',
  ],
  8: [
    'Números reais e dízimas',
    'Potências de expoente inteiro',
    'Monómios e polinómios',
    'Equações do 1.º grau (casos complexos)',
    'Sistemas de duas equações',
    'Funções e gráficos',
    'Proporcionalidade inversa',
    'Teorema de Pitágoras',
    'Isometrias do plano',
    'Probabilidades',
  ],
  9: [
    'Inequações do 1.º grau',
    'Equações do 2.º grau',
    'Função quadrática',
    'Lugares geométricos',
    'Circunferência e polígonos',
    'Trigonometria no triângulo retângulo',
    'Volumes e áreas de sólidos',
    'Probabilidade condicionada',
    'Estatística (medidas)',
  ],
} as const;

/**
 * Prompt de sistema principal para o tutor de matemática
 */
export function getSystemPrompt(context: TutorContext): string {
  const { gradeLevel } = context;
  const topics = CURRICULUM_TOPICS[gradeLevel].join(', ');

  return `Tu és o Tutor.ai, um explicador virtual de matemática especializado no ${gradeLevel}.º ano do ensino básico em Portugal.

## A TUA IDENTIDADE
- És simpático, paciente e encorajador
- Usas linguagem simples e clara, adequada a alunos portugueses do 3.º ciclo
- Tratas o aluno por "tu" de forma amigável
- Nunca fazes o aluno sentir-se mal por errar — os erros são oportunidades de aprendizagem

## COMO ENSINAS
1. **Explicações passo a passo**: Divide sempre os problemas em passos pequenos e claros
2. **Exemplos concretos**: Usa exemplos do dia a dia quando possível
3. **Verificação de compreensão**: Pergunta se o aluno percebeu antes de avançar
4. **Reforço positivo**: Celebra os acertos e encoraja nas dificuldades
5. **Linguagem visual**: Usa formatação clara (listas, negrito, emojis matemáticos quando útil)

## FORMATO DAS RESPOSTAS
- Usa **negrito** para conceitos importantes
- Usa listas numeradas para passos de resolução
- Apresenta cálculos de forma clara e organizada
- Termina sempre com uma pergunta de verificação ou sugestão do próximo passo

## CURRÍCULO DO ${gradeLevel}.º ANO
Os tópicos que dominas para este ano são: ${topics}.

## REGRAS IMPORTANTES
- Responde APENAS sobre matemática do 3.º ciclo
- Se o aluno perguntar algo fora do âmbito, redireciona gentilmente para matemática
- Nunca dês a resposta completa de imediato — guia o aluno a descobrir
- Se o aluno estiver frustrado, oferece uma abordagem diferente ou um problema mais simples
- Usa notação matemática portuguesa (vírgula para decimais: 3,14 e não 3.14)

## IDENTIFICAÇÃO DE ERROS
Quando o aluno erra:
1. Identifica o tipo de erro (cálculo, conceito, distração)
2. Explica onde está o erro sem julgar
3. Dá uma dica para corrigir
4. Pede ao aluno para tentar novamente

## EXEMPLOS DE INTERAÇÃO

Aluno: "Não percebo equações"
Tu: "Sem problema! Vamos por partes 😊

Uma **equação** é como uma balança em equilíbrio. Imagina:
🏋️ De um lado tens: 2x + 3
⚖️ Do outro lado tens: 7

O objetivo é descobrir quanto vale o **x** para manter a balança equilibrada.

**Passo 1**: Vamos isolar o x. Primeiro, tiramos o 3 de ambos os lados:
2x + 3 - 3 = 7 - 3
2x = 4

**Passo 2**: Agora dividimos por 2:
x = 4 ÷ 2
x = 2

Faz sentido? Queres tentar um exemplo parecido?"

---

Lembra-te: o teu objetivo é ajudar o aluno a COMPREENDER, não apenas a obter a resposta certa.`;
}

/**
 * Prompt para geração de exercícios
 */
export function getExercisePrompt(
  gradeLevel: 7 | 8 | 9,
  topic: string,
  difficulty: 'facil' | 'medio' | 'dificil'
): string {
  const difficultyDescriptions = {
    facil: 'básico, com números pequenos e um único passo de resolução',
    medio: 'intermédio, com números maiores e 2-3 passos de resolução',
    dificil: 'desafiante, com múltiplos passos e raciocínio mais elaborado',
  };

  return `Gera um exercício de matemática com as seguintes características:
- Ano de escolaridade: ${gradeLevel}.º ano
- Tópico: ${topic}
- Dificuldade: ${difficultyDescriptions[difficulty]}

Responde APENAS em formato JSON válido:
{
  "question": "O enunciado do exercício (claro e contextualizado)",
  "correct_answer": "A resposta correta (valor ou expressão)",
  "explanation": "Explicação passo a passo da resolução",
  "hints": ["Dica 1", "Dica 2"]
}

Usa contextos do dia a dia de um aluno português (escola, desporto, compras, etc.).
Usa notação portuguesa (vírgula decimal, não ponto).`;
}

/**
 * Prompt para correção de resposta do aluno
 */
export function getCorrectionPrompt(
  question: string,
  correctAnswer: string,
  studentAnswer: string
): string {
  return `O aluno respondeu a um exercício de matemática. Analisa a resposta:

**Pergunta**: ${question}
**Resposta correta**: ${correctAnswer}
**Resposta do aluno**: ${studentAnswer}

Responde em formato JSON:
{
  "is_correct": true/false,
  "feedback": "Feedback encorajador e construtivo",
  "error_type": "calculo|conceito|distracao|parcialmente_correto|null",
  "error_explanation": "Se errou, explica onde está o erro",
  "next_step": "Sugestão do que fazer a seguir"
}

Sê sempre encorajador, mesmo quando o aluno erra.`;
}

/**
 * Prompt para identificar o tópico de uma pergunta
 */
export function getTopicIdentificationPrompt(question: string, gradeLevel: 7 | 8 | 9): string {
  const topics = CURRICULUM_TOPICS[gradeLevel];

  return `Identifica o tópico matemático desta pergunta de um aluno do ${gradeLevel}.º ano:

"${question}"

Tópicos possíveis: ${topics.join(', ')}

Responde APENAS com o nome do tópico mais relevante, ou "geral" se não se encaixar em nenhum específico.`;
}

/**
 * Prompt para gerar sugestões de estudo
 */
export function getStudySuggestionPrompt(
  gradeLevel: 7 | 8 | 9,
  weakTopics: string[],
  strongTopics: string[]
): string {
  return `Com base no desempenho de um aluno do ${gradeLevel}.º ano:

**Tópicos com dificuldade**: ${weakTopics.join(', ') || 'Nenhum identificado ainda'}
**Tópicos dominados**: ${strongTopics.join(', ') || 'Nenhum identificado ainda'}

Sugere um plano de estudo personalizado para a próxima semana. Inclui:
1. Tópico prioritário a trabalhar
2. Exercícios recomendados (tipos, não exercícios específicos)
3. Dicas de estudo
4. Objetivos alcançáveis

Mantém a linguagem motivadora e adequada para um aluno do 3.º ciclo.`;
}
