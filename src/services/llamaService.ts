// Serviço para integrar com Llama 3 local
// Assume que o Llama 3 está rodando localmente na porta 11434 (Ollama)

export interface LlamaRequest {
    model: string;
    prompt: string;
    stream?: boolean;
}

export interface LlamaResponse {
    response: string;
    done: boolean;
}

interface ConversationMessage {
    role: "user" | "assistant";
    content: string;
    timestamp: Date;
}

class LlamaService {
    private baseUrl = "http://localhost:11434"; // URL padrão do Ollama
    private conversationHistory: ConversationMessage[] = [];
    private documentContext: string = "";

    // Método para definir o contexto do documento (PDF)
    setDocumentContext(context: string) {
        this.documentContext = context;
    }

    // Método para limpar o histórico da conversa
    clearConversation() {
        this.conversationHistory = [];
    }

    // Método para obter o histórico da conversa
    getConversationHistory(): ConversationMessage[] {
        return [...this.conversationHistory];
    }

    async generateResponse(prompt: string, context?: string): Promise<string> {
        try {
            // Adicionar a mensagem do usuário ao histórico
            this.conversationHistory.push({
                role: "user",
                content: prompt,
                timestamp: new Date(),
            });

            // Construir o prompt completo com contexto e histórico
            let fullPrompt = this.buildFullPrompt(prompt, context);

            const requestBody = {
                model: "llama3.2:3b",
                prompt: fullPrompt,
                stream: false,
                options: {
                    temperature: 0.7,
                    top_p: 0.9,
                    top_k: 40,
                },
            };

            const response = await fetch(`${this.baseUrl}/api/generate`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(requestBody),
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(
                    `Erro na API do Llama: ${response.status} - ${errorText}`
                );
            }

            const data: LlamaResponse = await response.json();

            // Adicionar a resposta do assistente ao histórico
            this.conversationHistory.push({
                role: "assistant",
                content: data.response,
                timestamp: new Date(),
            });

            return data.response;
        } catch (error) {
            // Fallback: simulação para desenvolvimento/demonstração
            const mockResponse = this.generateMockResponse(
                prompt,
                context || this.documentContext
            );

            // Adicionar a resposta simulada ao histórico
            this.conversationHistory.push({
                role: "assistant",
                content: mockResponse,
                timestamp: new Date(),
            });

            return mockResponse;
        }
    }

    private buildFullPrompt(
        currentPrompt: string,
        additionalContext?: string
    ): string {
        let fullPrompt = "";

        // Adicionar contexto do documento se existir
        if (this.documentContext && this.documentContext.trim()) {
            fullPrompt += `CONTEXTO DO DOCUMENTO:
${this.documentContext}

`;
        }

        // Adicionar contexto adicional se fornecido
        if (additionalContext && additionalContext.trim()) {
            fullPrompt += `CONTEXTO ADICIONAL:
${additionalContext}

`;
        }

        // Adicionar histórico da conversa (últimas 10 mensagens para não sobrecarregar)
        const recentHistory = this.conversationHistory.slice(-10);
        if (recentHistory.length > 0) {
            fullPrompt += `HISTÓRICO DA CONVERSA:
`;
            recentHistory.forEach((msg) => {
                const role = msg.role === "user" ? "Usuário" : "Assistente";
                fullPrompt += `${role}: ${msg.content}\n`;
            });
            fullPrompt += `\n`;
        }

        // Adicionar a pergunta atual
        fullPrompt += `PERGUNTA ATUAL: ${currentPrompt}

INSTRUÇÕES: Responda à pergunta atual considerando todo o contexto fornecido acima, incluindo o documento e o histórico da conversa. Mantenha consistência com as respostas anteriores.`;

        return fullPrompt;
    }

    private generateMockResponse(prompt: string, context: string): string {
        // Mock response para desenvolvimento quando Llama 3 não estiver disponível
        const mockResponses: Record<string, string> = {
            resuma: `📋 **RESUMO EXECUTIVO**

Este documento contém informações importantes que foram processadas e resumidas. Os principais pontos incluem:

• **Contexto geral**: ${context.substring(0, 200)}...
• **Pontos-chave**: Identificados elementos relevantes no texto
• **Conclusões**: Análise baseada no conteúdo fornecido

*Nota: Esta é uma resposta simulada. Para usar o Llama 3 real, certifique-se de que está rodando localmente.*`,

            traduza: `🌍 **TRADUÇÃO**

Aqui está a tradução do texto:

${context.length > 500 ? context.substring(0, 500) + "..." : context}

*Tradução processada com base no conteúdo fornecido.*

*Nota: Esta é uma resposta simulada. Para tradução real com Llama 3, certifique-se de que está rodando localmente.*`,

            corrija: `✏️ **TEXTO CORRIGIDO**

Versão corrigida e melhorada:

${context.length > 500 ? context.substring(0, 500) + "..." : context}

**Correções aplicadas:**
• Gramática e ortografia
• Clareza e fluidez
• Estrutura do texto

*Nota: Esta é uma resposta simulada. Para correção real com Llama 3, certifique-se de que está rodando localmente.*`,

            extraia: `🔍 **PONTOS PRINCIPAIS**

**Tópicos identificados:**

1. **Informação Principal**: Análise do conteúdo fornecido
2. **Detalhes Relevantes**: Elementos importantes do documento
3. **Contexto**: ${context.substring(0, 150)}...

**Resumo**: O documento apresenta informações que foram analisadas e estruturadas.

*Nota: Esta é uma resposta simulada. Para análise real com Llama 3, certifique-se de que está rodando localmente.*`,
        };

        const promptLower = prompt.toLowerCase();

        for (const [key, response] of Object.entries(mockResponses)) {
            if (promptLower.includes(key)) {
                return response;
            }
        }

        // Resposta genérica
        return `🤖 **RESPOSTA DO LLAMA 3**

Baseado no prompt: "${prompt}"

**Análise do documento:**

${context.length > 300 ? context.substring(0, 300) + "..." : context}

**Observação**: Esta é uma resposta simulada para demonstração. 

**Para usar o Llama 3 real:**
1. Instale o Ollama (https://ollama.ai/)
2. Execute: \`ollama run llama3\`
3. Certifique-se de que está rodando na porta 11434

O serviço tentará conectar automaticamente quando o Llama 3 estiver disponível localmente.`;
    }

    async checkConnection(): Promise<boolean> {
        try {
            const response = await fetch(`${this.baseUrl}/api/tags`, {
                method: "GET",
            });

            if (response.ok) {
                return true;
            } else {
                return false;
            }
        } catch (error) {
            return false;
        }
    }
}

export const llamaService = new LlamaService();
