# 🎓 Tutor.ai

**Plataforma educacional de IA para matemática do 3.º ciclo em Portugal (7.º ao 9.º ano)**

Uma plataforma modular e escalável onde a IA atua como motor linguístico interno, focada em proporcionar uma experiência educativa de qualidade.

---

## 📋 Índice

- [Visão Geral](#-visão-geral)
- [Funcionalidades](#-funcionalidades)
- [Arquitetura](#-arquitetura)
- [Instalação](#-instalação)
- [Configuração](#-configuração)
- [Uso](#-uso)
- [API](#-api)
- [Roadmap](#-roadmap)
- [Contribuir](#-contribuir)

---

## 🎯 Visão Geral

O Tutor.ai é um explicador virtual de matemática que:

- ✅ Responde a dúvidas de matemática do 3.º ciclo
- ✅ Explica conceitos passo a passo
- ✅ Gera exercícios adaptados ao nível do aluno
- ✅ Corrige respostas e identifica erros de raciocínio
- ✅ Usa linguagem simples adequada a alunos portugueses

**Não é apenas um "wrapper do GPT"** — é uma plataforma completa com:
- Abstração multi-model (OpenAI, Claude, Mistral)
- Sistema de prompts educacionais especializados
- Base de dados para histórico e progresso
- Rate limiting e controlo de uso
- Interface moderna e responsiva

---

## ✨ Funcionalidades

### MVP (Fase 1) - Atual

| Funcionalidade | Descrição |
|----------------|-----------|
| 💬 Chat Inteligente | Conversação natural com explicações passo a passo |
| 📚 Currículo Português | Conteúdos alinhados com o 7.º, 8.º e 9.º ano |
| 📝 Exercícios | Geração automática de exercícios por tópico e dificuldade |
| ✅ Correção | Verificação de respostas com feedback construtivo |
| 🔢 Limite Diário | 50 mensagens gratuitas por dia |
| 💾 Histórico | Guarda conversas e progresso |

### Planeadas (Fase 2-3)

- [ ] Perfis de utilizadores (aluno/pai/professor)
- [ ] Sistema de progresso e gamificação
- [ ] RAG com conteúdos curriculares
- [ ] Dashboard para escolas
- [ ] Subscrição premium
- [ ] Multi-disciplinas

---

## 🏗 Arquitetura

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND                                 │
│  React 18 + Vite + TailwindCSS                                  │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐             │
│  │  Chat UI    │  │  Exercícios │  │  Progresso  │             │
│  └─────────────┘  └─────────────┘  └─────────────┘             │
└────────────────────────────┬────────────────────────────────────┘
                             │ REST API
┌────────────────────────────┴────────────────────────────────────┐
│                         BACKEND                                  │
│  Node.js + Express + TypeScript                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │  API Layer: Routes + Controllers + Middleware               ││
│  └─────────────────────────────────────────────────────────────┘│
│  ┌─────────────────────────────────────────────────────────────┐│
│  │  Service Layer                                              ││
│  │  ├── AI Provider Manager (abstração multi-model)           ││
│  │  ├── Prompt Engine (prompts especializados)                ││
│  │  ├── Chat Service                                           ││
│  │  └── Session Service                                        ││
│  └─────────────────────────────────────────────────────────────┘│
│  ┌─────────────────────────────────────────────────────────────┐│
│  │  Data Layer: SQLite (migrável para PostgreSQL)             ││
│  └─────────────────────────────────────────────────────────────┘│
└────────────────────────────┬────────────────────────────────────┘
                             │
┌────────────────────────────┴────────────────────────────────────┐
│                    AI PROVIDERS                                  │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐             │
│  │  OpenAI ✅  │  │  Claude     │  │  Mistral    │             │
│  └─────────────┘  └─────────────┘  └─────────────┘             │
└─────────────────────────────────────────────────────────────────┘
```

### Estrutura de Diretórios

```
tutor.ai/
├── backend/
│   ├── src/
│   │   ├── config/          # Configurações
│   │   ├── controllers/     # Controladores REST
│   │   ├── middleware/      # Rate limiting, erros
│   │   ├── models/          # Base de dados
│   │   ├── routes/          # Definição de rotas
│   │   ├── services/        # Lógica de negócio
│   │   │   └── ai/          # Serviços de IA
│   │   │       └── prompts/ # Prompts especializados
│   │   └── app.ts           # Entry point
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # Componentes React
│   │   ├── services/        # API client
│   │   ├── styles/          # TailwindCSS
│   │   └── App.tsx          # Componente principal
│   └── package.json
└── docs/
```

---

## 🚀 Instalação

### Pré-requisitos

- Node.js 18+
- npm ou yarn
- Chave API da OpenAI

### 1. Clonar o repositório

```bash
git clone https://github.com/seu-usuario/tutor.ai.git
cd tutor.ai
```

### 2. Instalar dependências

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 3. Configurar variáveis de ambiente

```bash
cd backend
cp .env.example .env
```

Edita o ficheiro `.env`:

```env
# Obrigatório
OPENAI_API_KEY=sk-your-api-key-here

# Opcional (valores por defeito)
PORT=3001
OPENAI_MODEL=gpt-3.5-turbo
DAILY_MESSAGE_LIMIT=50
```

### 4. Iniciar a aplicação

**Desenvolvimento (duas terminais):**

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

**Produção:**

```bash
# Build
cd backend && npm run build
cd ../frontend && npm run build

# Servir
cd backend && npm start
```

---

## ⚙️ Configuração

### Variáveis de Ambiente

| Variável | Descrição | Default |
|----------|-----------|---------|
| `PORT` | Porta do servidor | `3001` |
| `NODE_ENV` | Ambiente | `development` |
| `OPENAI_API_KEY` | Chave API OpenAI | *obrigatório* |
| `OPENAI_MODEL` | Modelo a usar | `gpt-3.5-turbo` |
| `DAILY_MESSAGE_LIMIT` | Mensagens por dia | `50` |
| `MAX_TOKENS_PER_REQUEST` | Tokens máximos | `2000` |
| `DATABASE_PATH` | Caminho da BD | `./data/tutor.db` |
| `FRONTEND_URL` | URL do frontend | `http://localhost:5173` |

### Modelos Recomendados

| Modelo | Custo | Qualidade | Uso Recomendado |
|--------|-------|-----------|-----------------|
| `gpt-3.5-turbo` | Baixo | Boa | MVP, testes |
| `gpt-4-turbo` | Médio | Excelente | Produção |
| `gpt-4o` | Médio | Excelente | Produção |

---

## 📖 Uso

### Interface Web

1. Acede a `http://localhost:5173`
2. Escolhe o teu ano (7.º, 8.º ou 9.º)
3. Clica em "Começar a aprender"
4. Faz perguntas de matemática!

### Exemplos de Perguntas

```
"Não percebo equações do 1.º grau"
"Como resolvo 2x + 3 = 7?"
"Explica-me o teorema de Pitágoras"
"Gera um exercício de frações"
"O que são números racionais?"
```

---

## 🔌 API

### Endpoints

#### Sessões

```http
POST /api/sessions
Content-Type: application/json

{ "gradeLevel": 7 }
```

```http
GET /api/sessions/:sessionId
GET /api/sessions/:sessionId/stats
PATCH /api/sessions/:sessionId
```

#### Chat

```http
POST /api/chat/message
X-Session-Id: <session-id>
Content-Type: application/json

{ "message": "Como resolvo equações?" }
```

```http
GET /api/chat/conversations
GET /api/chat/conversations/:conversationId
```

#### Exercícios

```http
POST /api/exercises/generate
X-Session-Id: <session-id>
Content-Type: application/json

{
  "topic": "Equações do 1.º grau",
  "difficulty": "medio"
}
```

```http
POST /api/exercises/:exerciseId/check
Content-Type: application/json

{ "answer": "x = 2" }
```

```http
GET /api/exercises/topics
```

---

## 🗺 Roadmap

### Fase 1 - MVP ✅
- [x] Backend Node.js + Express + TypeScript
- [x] Integração OpenAI
- [x] Sistema de prompts educacionais
- [x] Chat com explicações passo a passo
- [x] Geração de exercícios
- [x] Limite diário de uso
- [x] Frontend React com chat

### Fase 2 - Produto
- [ ] Autenticação (aluno/pai/professor)
- [ ] Histórico persistente
- [ ] Sistema de progresso e gamificação
- [ ] RAG com conteúdos curriculares portugueses
- [ ] Monetização (freemium + premium)
- [ ] App móvel

### Fase 3 - Plataforma
- [ ] Multi-disciplinas (Português, Ciências, etc.)
- [ ] Multi-model AI (Claude, Mistral, Llama)
- [ ] Dashboard para escolas
- [ ] API para integrações
- [ ] Infraestrutura enterprise

---

## 🤝 Contribuir

Contribuições são bem-vindas! Por favor:

1. Faz fork do repositório
2. Cria uma branch (`git checkout -b feature/nova-funcionalidade`)
3. Commit das alterações (`git commit -m 'Adiciona nova funcionalidade'`)
4. Push para a branch (`git push origin feature/nova-funcionalidade`)
5. Abre um Pull Request

---

## 📄 Licença

Este projeto está sob a licença MIT. Vê o ficheiro [LICENSE](LICENSE) para mais detalhes.

---

## 📞 Contacto

- **Email**: [a definir]
- **Website**: [a definir]

---

<p align="center">
  <strong>Tutor.ai</strong> - Matemática ao teu ritmo 🎓
</p>
