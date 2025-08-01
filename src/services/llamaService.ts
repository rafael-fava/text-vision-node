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

class LlamaService {
    private baseUrl = "http://localhost:11434"; // URL padrão do Ollama

    async generateResponse(prompt: string, context: string): Promise<string> {
        try {
            let fullPrompt = prompt;

            // Se houver contexto (texto de PDF ou informações de arquivo), incluir no prompt
            if (context && context.trim()) {
                fullPrompt = `${prompt}

Contexto adicional do arquivo:
${context}

Por favor, responda à pergunta considerando o contexto fornecido acima.`;
            }

            console.log("🔄 Enviando para Llama:", {
                prompt: fullPrompt.substring(0, 200) + "...",
                contextLength: context.length,
                fullPromptLength: fullPrompt.length,
            });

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

            console.log(
                "📤 Request body:",
                JSON.stringify(requestBody, null, 2)
            );

            const response = await fetch(`${this.baseUrl}/api/generate`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(requestBody),
            });

            console.log(
                "📥 Response status:",
                response.status,
                response.statusText
            );

            if (!response.ok) {
                const errorText = await response.text();
                console.error(
                    "❌ Erro na API do Llama:",
                    response.status,
                    errorText
                );
                throw new Error(
                    `Erro na API do Llama: ${response.status} - ${errorText}`
                );
            }

            const data: LlamaResponse = await response.json();
            console.log(
                "✅ Resposta do Llama recebida:",
                data.response.substring(0, 100) + "..."
            );
            return data.response;
        } catch (error) {
            console.error("❌ Erro ao conectar com Llama 3:", error);

            // Fallback: simulação para desenvolvimento/demonstração
            console.log("🔄 Usando resposta simulada como fallback");
            return this.generateMockResponse(prompt, context);
        }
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
            console.log("🔍 Verificando conexão com Ollama...");
            const response = await fetch(`${this.baseUrl}/api/tags`, {
                method: "GET",
            });

            console.log("📡 Status da conexão:", response.status);

            if (response.ok) {
                const data = await response.json();
                console.log(
                    "✅ Ollama conectado, modelos disponíveis:",
                    data.models?.map((m: any) => m.name) || []
                );
                return true;
            } else {
                console.log(
                    "❌ Ollama não respondeu corretamente:",
                    response.status
                );
                return false;
            }
        } catch (error) {
            console.error("❌ Erro ao verificar conexão com Ollama:", error);
            return false;
        }
    }
}

export const llamaService = new LlamaService();
