/**
 * Interface abstrata para provedores de IA
 * Permite facilmente trocar entre OpenAI, Claude, Mistral, etc.
 */

export interface AIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AICompletionOptions {
  messages: AIMessage[];
  maxTokens?: number;
  temperature?: number;
  stream?: boolean;
}

export interface AICompletionResult {
  content: string;
  tokensUsed: {
    prompt: number;
    completion: number;
    total: number;
  };
  model: string;
  finishReason: string;
}

export interface AIProvider {
  readonly name: string;
  readonly modelId: string;

  complete(options: AICompletionOptions): Promise<AICompletionResult>;
  isAvailable(): Promise<boolean>;
}

/**
 * Gestor de provedores de IA
 * Permite failover entre múltiplos provedores
 */
export class AIProviderManager {
  private providers: Map<string, AIProvider> = new Map();
  private primaryProvider: string | null = null;

  registerProvider(provider: AIProvider, isPrimary = false): void {
    this.providers.set(provider.name, provider);
    if (isPrimary || !this.primaryProvider) {
      this.primaryProvider = provider.name;
    }
  }

  getProvider(name?: string): AIProvider {
    const providerName = name || this.primaryProvider;
    if (!providerName) {
      throw new Error('Nenhum provedor de IA configurado');
    }

    const provider = this.providers.get(providerName);
    if (!provider) {
      throw new Error(`Provedor de IA "${providerName}" não encontrado`);
    }

    return provider;
  }

  async complete(options: AICompletionOptions, providerName?: string): Promise<AICompletionResult> {
    const provider = this.getProvider(providerName);

    // Tentar provedor primário
    try {
      return await provider.complete(options);
    } catch (error) {
      // Se falhar e houver outros provedores, tentar failover
      if (!providerName && this.providers.size > 1) {
        for (const [name, fallbackProvider] of this.providers) {
          if (name !== this.primaryProvider) {
            try {
              console.warn(`Failover para provedor: ${name}`);
              return await fallbackProvider.complete(options);
            } catch {
              continue;
            }
          }
        }
      }
      throw error;
    }
  }

  listProviders(): string[] {
    return Array.from(this.providers.keys());
  }
}

// Instância global do gestor
export const aiManager = new AIProviderManager();
