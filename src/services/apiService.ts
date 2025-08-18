// src/services/apiService.ts
import { getAuthToken } from "./authService";

// Update the Message interface
interface Message {
    id: string;
    id_mensagem: string; // Add this new field
    role: "user" | "assistant";
    content: string;
    timestamp: Date;
    file?: File;
}

export interface User {
    name: string;
    username: string;
    email: string;
}
interface MessageRequest {
    mensagem: string;
    modelo: string;
    id_chat?: string;
}

// Update the MessageResponse interface
interface MessageResponse {
    mensagem_gerada: string;
    id_chat: string;
    nome_chat: string;
    id_mensagem: string; // Add this
}

interface ModelInfo {
    nome_original: string;
    nome_fantasia: string;
    descricao: string;
}

interface ModelListResponse {
    modelos: {
        nome_original: string;
        nome_fantasia: string;
        descricao: string;
    }[];
}

interface ChatItem {
    id_chat: string;
    nome_chat: string;
}

interface ChatListResponse {
    chats: ChatItem[];
}

interface FileUploadResponse {
    id_arquivo: string;
    nome_arquivo: string;
}

class ApiService {
    private baseUrl = "http://localhost:8000"; // Verifique se esta URL está correta

    private async getAuthHeaders(): Promise<HeadersInit> {
        try {
            const { token } = await getAuthToken();
            if (!token) throw new Error("Token não encontrado");

            return {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            };
        } catch (error) {
            console.error("Erro ao obter token:", error);
            throw error;
        }
    }

    async listModels(): Promise<ModelInfo[]> {
        try {
            const response = await fetch(`${this.baseUrl}/models`, {
                headers: await this.getAuthHeaders(),
                credentials: "include",
            });

            if (!response.ok) {
                throw new Error(`Erro HTTP: ${response.status}`);
            }

            const data: ModelListResponse = await response.json();

            if (!data?.modelos) {
                throw new Error("Formato de resposta inválido");
            }

            return data.modelos;
        } catch (error) {
            console.error("Erro ao listar modelos:", error);

            // Fallback local apenas para desenvolvimento
            if (process.env.NODE_ENV === "development") {
                return [
                    {
                        nome_original: "gpt-4o-mini",
                        nome_fantasia: "Rápido",
                        descricao: "Mais barato/rápido para conversa diária.",
                    },
                    {
                        nome_original: "gpt-4.1",
                        nome_fantasia: "Equilibrado",
                        descricao: "Melhor raciocínio geral.",
                    },
                    {
                        nome_original: "gpt-4.1-mini",
                        nome_fantasia: "Econômico",
                        descricao: "Custo baixo, bom para rascunhos.",
                    },
                ];
            }

            throw error;
        }
    }

    async listChats(): Promise<ChatItem[]> {
        try {
            const response = await fetch(`${this.baseUrl}/chats`, {
                headers: await this.getAuthHeaders(),
                credentials: "include",
            });

            if (!response.ok) {
                throw new Error(`Erro HTTP: ${response.status}`);
            }

            const data = await response.json();
            return data.chats || [];
        } catch (error) {
            console.error("Erro ao listar chats:", error);
            throw error;
        }
    }

    async getChatMessages(chatId: string): Promise<Message[]> {
        try {
            const response = await fetch(`${this.baseUrl}/messages/${chatId}`, {
                headers: await this.getAuthHeaders(),
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();

            if (Array.isArray(data.mensagens)) {
                return data.mensagens.map((msg: any) => ({
                    id: `msg-${msg.id_mensagem || Date.now()}`, // Use server ID or fallback
                    id_mensagem: msg.id_mensagem, // Store the server-generated ID
                    role: msg.role === "assistant" ? "assistant" : "user",
                    content: msg.conteudo,
                    timestamp: new Date(msg.timestamp || Date.now()),
                }));
            }

            throw new Error("Invalid messages format");
        } catch (error) {
            console.error("Error getting chat messages:", error);
            return [];
        }
    }

    async sendMessage(message: string, model: string, chatId?: string) {
        const headers = await this.getAuthHeaders();
        const payload = { mensagem: message, modelo: model, id_chat: chatId };

        const response = await fetch(`${this.baseUrl}/messages`, {
            method: "POST",
            headers,
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const responseData = await response.json();

        return {
            ...responseData,
            id_mensagem: responseData.id_mensagem || `temp-${Date.now()}`, // Ensure we always have an ID
        };
    }

    async uploadFile(chatId: string, file: File): Promise<FileUploadResponse> {
        const formData = new FormData();
        formData.append("arquivo", file);
        formData.append("id_chat", chatId);

        try {
            const headers = await this.getAuthHeaders();
            delete headers["Content-Type"];

            const response = await fetch(`${this.baseUrl}/files`, {
                method: "POST",
                headers,
                body: formData,
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error("Error uploading file:", error);
            throw error;
        }
    }
}

export const apiService = new ApiService();
