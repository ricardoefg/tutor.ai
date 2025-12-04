import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config/index.js';
import { initializeDatabase } from './models/database.js';
import { router } from './routes/index.js';
import { globalRateLimiter, errorHandler, notFoundHandler } from './middleware/index.js';
import { aiManager, createOpenAIProvider } from './services/ai/index.js';

// Criar aplicação Express
const app = express();

// ============================================
// Middleware Global
// ============================================

// Segurança
app.use(helmet());

// CORS
app.use(
  cors({
    origin: config.cors.frontendUrl,
    credentials: true,
  })
);

// Parsing JSON
app.use(express.json({ limit: '1mb' }));

// Rate limiting global
app.use(globalRateLimiter);

// ============================================
// Rotas
// ============================================

app.use('/api', router);

// Rota raiz
app.get('/', (_req, res) => {
  res.json({
    name: 'Tutor.ai API',
    version: '1.0.0',
    description: 'Plataforma educacional de IA para matemática',
    docs: '/api/health',
  });
});

// ============================================
// Tratamento de Erros
// ============================================

app.use(notFoundHandler);
app.use(errorHandler);

// ============================================
// Inicialização
// ============================================

async function bootstrap(): Promise<void> {
  try {
    // Inicializar base de dados
    initializeDatabase();

    // Registar provedor de IA
    const openaiProvider = createOpenAIProvider();
    aiManager.registerProvider(openaiProvider, true);

    // Verificar disponibilidade da IA (opcional, não bloqueia startup)
    openaiProvider.isAvailable().then((available) => {
      if (available) {
        console.log('✅ OpenAI API disponível');
      } else {
        console.warn('⚠️ OpenAI API pode não estar disponível');
      }
    });

    // Iniciar servidor
    app.listen(config.port, () => {
      console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   🎓 Tutor.ai - Plataforma Educacional de IA              ║
║                                                           ║
║   Servidor iniciado com sucesso!                          ║
║                                                           ║
║   📍 URL: http://localhost:${config.port}                      ║
║   🔧 Ambiente: ${config.nodeEnv.padEnd(11)}                        ║
║   🤖 Modelo: ${config.openai.model.padEnd(13)}                      ║
║   📊 Limite diário: ${String(config.limits.dailyMessages).padEnd(3)} mensagens                   ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('❌ Erro ao iniciar servidor:', error);
    process.exit(1);
  }
}

bootstrap();

export { app };
