import OpenAI from 'openai';
import { config } from '../../config/index.js';
import type { AIProvider, AICompletionOptions, AICompletionResult, AIMessage } from './ai-provider.js';

export class OpenAIProvider implements AIProvider {
  readonly name = 'openai';
  readonly modelId: string;
  private client: OpenAI;

  constructor(apiKey?: string, model?: string) {
    this.client = new OpenAI({
      apiKey: apiKey || config.openai.apiKey,
    });
    this.modelId = model || config.openai.model;
  }

  async complete(options: AICompletionOptions): Promise<AICompletionResult> {
    const { messages, maxTokens, temperature = 0.7 } = options;

    const response = await this.client.chat.completions.create({
      model: this.modelId,
      messages: messages.map((msg) => ({
        role: msg.role,
        content: msg.content,
      })),
      max_tokens: maxTokens || config.openai.maxTokens,
      temperature,
    });

    const choice = response.choices[0];

    return {
      content: choice.message.content || '',
      tokensUsed: {
        prompt: response.usage?.prompt_tokens || 0,
        completion: response.usage?.completion_tokens || 0,
        total: response.usage?.total_tokens || 0,
      },
      model: response.model,
      finishReason: choice.finish_reason || 'unknown',
    };
  }

  async isAvailable(): Promise<boolean> {
    try {
      // Teste simples para verificar se a API está acessível
      await this.client.models.list();
      return true;
    } catch {
      return false;
    }
  }
}

/**
 * Factory para criar provedor OpenAI com configurações específicas
 */
export function createOpenAIProvider(options?: {
  apiKey?: string;
  model?: string;
}): OpenAIProvider {
  return new OpenAIProvider(options?.apiKey, options?.model);
}
