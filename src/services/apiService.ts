// src/services/apiService.ts

interface Message {
    id: string;
    role: "user" | "assistant";
    content: string;
    timestamp: Date;
    file?: File;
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
}

interface ModelInfo {
    nome_original: string;
    nome_fantasia: string;
    descricao: string;
}

interface ModelListResponse {
    modelos: ModelInfo[];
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
        const token = localStorage.getItem("authToken"); // Token do backend

        if (!token) {
            console.error("No auth token found");
            throw new Error("Authentication token not found");
        }

        return {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        };
    }

    async listModels(): Promise<ModelInfo[]> {
        try {
            console.log("Making request to:", `${this.baseUrl}/models`);
            const response = await fetch(`${this.baseUrl}/models`, {
                headers: await this.getAuthHeaders(),
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error("Error response:", errorText);
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data: ModelListResponse = await response.json();

            if (!data.modelos || !Array.isArray(data.modelos)) {
                console.error("Invalid response format:", data);
                throw new Error("Invalid response format");
            }

            console.log("Models received:", data.modelos);
            return data.modelos;
        } catch (error) {
            console.error("Error listing models:", error);

            // Fallback para desenvolvimento
            return [
                {
                    nome_original: "gpt-4o-mini",
                    nome_fantasia: "Rápido",
                    descricao: "Modelo rápido para respostas instantâneas",
                },
                {
                    nome_original: "gpt-4.1",
                    nome_fantasia: "Padrão",
                    descricao: "Modelo balanceado entre velocidade e qualidade",
                },
            ];
        }
    }

    async listChats(): Promise<ChatItem[]> {
        try {
            const headers = await this.getAuthHeaders();
            console.log("Headers being sent:", headers); // Debug

            const response = await fetch(`${this.baseUrl}/chats`, {
                headers: headers,
                credentials: "include", // Importante para cookies/sessões
            });

            console.log("Response status:", response.status); // Debug

            if (!response.ok) {
                const errorText = await response.text();
                console.error("Full error response:", errorText);
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data: ChatListResponse = await response.json();
            return data.chats || [];
        } catch (error) {
            console.error("Full error listing chats:", error);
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
                return data.mensagens.map((content: string, index: number) => ({
                    id: `msg-${chatId}-${index}`,
                    role: index % 2 === 0 ? "user" : "assistant",
                    content,
                    timestamp: new Date(),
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

        console.log("Enviando mensagem:", {
            url: `${this.baseUrl}/messages`,
            payload,
            headers,
        });

        const response = await fetch(`${this.baseUrl}/messages`, {
            method: "POST",
            headers,
            body: JSON.stringify(payload),
        });

        console.log("Resposta da API:", {
            status: response.status,
            statusText: response.statusText,
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error("Detalhes do erro:", errorText);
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
