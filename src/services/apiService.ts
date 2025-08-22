import { getAuthToken } from "./authService";
interface Message {
    id: string;
    id_mensagem: string;
    role: "user" | "assistant";
    content: string;
    timestamp: Date;
    file?: File;
}

interface CreateChatRequest {
    nome_chat: string;
}

interface CreateChatResponse {
    id_chat: string;
    nome_chat: string;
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

interface MessageResponse {
    mensagem_gerada: string;
    id_chat: string;
    nome_chat: string;
    id_mensagem: string;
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
    private baseUrl = "http://localhost:8000";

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
    async listModels() {
        try {
            const response = await fetch(`${this.baseUrl}/models`, {
                headers: await this.getAuthHeaders(),
                credentials: "include",
            });

            if (!response.ok) {
                throw new Error(`Erro HTTP: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error("Erro ao listar modelos:", error);
            throw error;
        }
    }

    async createChat(
        nomeChat: string = "Novo Chat"
    ): Promise<CreateChatResponse> {
        try {
            const headers = await this.getAuthHeaders();

            console.log("Criando chat com nome:", nomeChat);
            const response = await fetch(`${this.baseUrl}/chats`, {
                method: "POST",
                headers,
                body: JSON.stringify({ nome_chat: nomeChat }),
            });

            console.log("Create chat response status:", response.status);

            if (!response.ok) {
                const errorText = await response.text();
                console.error(
                    "Erro ao criar chat:",
                    response.status,
                    errorText
                );
                throw new Error(
                    `HTTP error! status: ${response.status} - ${errorText}`
                );
            }

            const responseData = await response.json();
            console.log("Chat criado com sucesso:", responseData);
            return responseData;
        } catch (error) {
            console.error("Erro completo ao criar chat:", error);
            throw error;
        }
    }

    async listChats(): Promise<ChatListResponse> {
        try {
            const response = await fetch(`${this.baseUrl}/chats`, {
                headers: await this.getAuthHeaders(),
                credentials: "include",
            });

            if (!response.ok) {
                throw new Error(`Erro HTTP: ${response.status}`);
            }

            return await response.json();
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
                    id: `msg-${msg.id_mensagem || Date.now()}`,
                    id_mensagem: msg.id_mensagem,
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

    async sendMessage(
        message: string,
        model: string,
        chatId?: string
    ): Promise<MessageResponse> {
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

        return await response.json();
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
