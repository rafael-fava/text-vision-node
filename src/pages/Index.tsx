import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChatInput } from '@/components/ChatInput';
import { ChatMessage } from '@/components/ChatMessage';

import { useToast } from '@/hooks/use-toast';
import { useAuth } from '../auth/authProvider';
import LoadingSpinner from '@/components/loading-spinner';
import { apiService } from '@/services/apiService';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Settings, ChevronDown } from 'lucide-react';


interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  file?: File;
}

interface ModelInfo {
  nome_original: string;
  nome_fantasia: string;
  descricao: string;
}

interface ChatItem {
  id_chat: string;
  nome_chat: string;
}

const Index = () => {
  const {
    isAuthenticated,
    user,
    login,
    logout,
    isLoading: authLoading,
  } = useAuth();

  const [selectedModel, setSelectedModel] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const { toast } = useToast();




  // No seu componente principal (index.tsx)

  const [availableModels, setAvailableModels] = useState<ModelInfo[]>([]);


  // Efeito para carregar modelos
  // E modifique o useEffect que carrega os modelos:
  useEffect(() => {
    const loadModels = async () => {
      try {
        const models = await apiService.listModels();
        setAvailableModels(models);

        // Só define o modelo selecionado se não estiver definido e houver modelos
        if (models.length > 0 && !selectedModel) {
          setSelectedModel(models[0].nome_original);
        }
      } catch (error) {
        console.error("Erro ao carregar modelos:", error);
        toast({
          variant: "destructive",
          title: "Erro",
          description: "Não foi possível carregar os modelos disponíveis.",
        });
      }
    };

    if (isAuthenticated) {
      loadModels();
    }
  }, [isAuthenticated, toast]); // Remova selectedModel das dependências

  const handleChatSelect = async (chatId: string) => {
    try {
      setCurrentChatId(chatId);
      const messages = await apiService.getChatMessages(chatId);
      setMessages(messages);
    } catch (error) {
      console.error("Erro ao carregar mensagens do chat:", error);
      setMessages([]);
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Não foi possível carregar as mensagens do chat.",
      });
    }
  };

  // Carrega os dados iniciais ao autenticar
  const loadInitialData = async () => {
    try {
      const models = await apiService.listModels();
      setAvailableModels(models);
      if (models.length > 0) setSelectedModel(models[0].nome_original);

      const chats = await apiService.listChats();
      if (chats.length > 0) {
        const mostRecentChat = chats[0];
        await handleChatSelect(mostRecentChat.id_chat);
      }
    } catch (error) {
      console.error("Error loading data:", error);
    }
  };


  useEffect(() => {
    if (isAuthenticated) {
      loadInitialData();
    }
  }, [isAuthenticated]);

  const handleModelChange = async (modelId: string) => {
    setSelectedModel(modelId);
    const model = availableModels.find(m => m.nome_original === modelId);
    if (model) {
      toast({
        title: `Modelo alterado para ${model.nome_fantasia}`,
        description: model.descricao,
      });
    }
  };

  const handleFileUpload = async (file: File) => {
    if (!currentChatId) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Crie ou selecione um chat antes de enviar arquivos",
      });
      return;
    }

    try {
      await apiService.uploadFile(currentChatId, file);
      setUploadedFile(file);
      toast({
        title: "Arquivo anexado!",
        description: `${file.name} foi enviado com sucesso.`,
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Não foi possível enviar o arquivo.",
      });
    }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) {
      toast({
        title: "Atenção",
        description: "Por favor, digite uma mensagem",
      });
      return;
    }

    // No handleSendMessage, adicione esta verificação no início:
    if (!selectedModel) {
      toast({
        title: "Atenção",
        description: "Por favor, selecione um modelo válido",
      });
      return;
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputValue,
      timestamp: new Date(),
      file: uploadedFile || undefined
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await apiService.sendMessage(
        inputValue,
        selectedModel,
        currentChatId || undefined
      );

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.mensagem_gerada,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMessage]);

      // Atualiza o chatId se for um novo chat
      if (!currentChatId) {
        setCurrentChatId(response.id_chat);
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Não foi possível enviar a mensagem.",
      });
    } finally {
      setIsLoading(false);
      setUploadedFile(null);
    }
  };

  const handleNewChat = () => {
    setMessages([]);
    setInputValue('');
    setUploadedFile(null);
    setCurrentChatId(null);
  };

  const handleRemoveFile = () => {
    setUploadedFile(null);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-subtle">
        <Card className="p-8 max-w-md w-full text-center">
          <div className="mb-6">
            <img src="/cimatec.png" alt="CIMAGPT" className="mx-auto h-16" />
          </div>
          <h1 className="text-2xl font-bold mb-4">Bem-vindo ao CIMAGPT</h1>
          <p className="text-muted-foreground mb-6">
            Por favor, faça login para acessar o sistema de IA.
          </p>
          <Button onClick={login} className="w-full bg-slate-500 hover:bg-neutral-400" size="lg">
            <img
              src="/microsoft-logo.png"
              alt="Microsoft"
              className="h-4 mr-2"
            />
            Entrar com Microsoft
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-subtle flex">


      <div className="flex-1 flex flex-col">
        <header className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-[#005ea8]/80">
          <div className="flex h-16 items-center px-6">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="logo-container w-20 h-15">
                  <img
                    src="/cimabot.png"
                    alt="CIMAGPT"
                    className="logo-image w-20 h-15 z-30"
                  />
                </div>
                <div className="flex flex-col items-start">
                  <img
                    src="/cimagptlogo.png"
                    alt="CIMAGPT Logo"
                    className="h-6 w-auto"
                  />
                  <div className="flex gap-2 mt-1">
                    {availableModels.length > 0 && (
                      <Select
                        value={selectedModel}
                        onValueChange={handleModelChange}
                      >
                        <SelectTrigger className="h-6 pl-2 pr-7 text-xs w-auto rounded-full hover:bg-primary/90">
                          <div className="flex items-center gap-1 relative pr-4">
                            <span className="truncate">
                              {availableModels.find(m => m.nome_original === selectedModel)?.nome_fantasia || 'Selecione'}
                            </span>
                            <ChevronDown className="h-3 w-3 opacity-50" />
                          </div>
                        </SelectTrigger>
                        <SelectContent>
                          {availableModels.map(model => (
                            <SelectItem
                              key={model.nome_original}
                              value={model.nome_original}
                              className="text-sm"
                            >
                              <div className="flex flex-col">
                                <span>{model.nome_fantasia}</span>
                                <span className="text-xs text-muted-foreground">
                                  {model.descricao}
                                </span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="ml-auto flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="flex flex-col items-end">
                  <span className="text-sm font-medium text-white">{user?.name}</span>
                  <span className="text-xs text-muted-foreground text-white">
                    {user?.username}
                  </span>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={logout}
                >
                  Sair
                </Button>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleNewChat}
                className="hover:bg-primary/10 transition-colors"
              >
                Novo Chat
              </Button>
            </div>
          </div>
        </header>

        <div className="flex-1 flex flex-col">
          {messages.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8">
              <div className="text-center max-w-2xl">
                <div className="flex flex-col items-center gap-4 mb-6">
                  <img
                    src="/cimatec.png"
                    alt="CIMAGPT"
                    className="logo-text-image h-12"
                  />
                </div>
                <p className="text-lg text-muted-foreground mb-8">
                  Olá! Bem-vindo ao CIMAGPT. Como posso lhe ajudar?
                </p>


                {availableModels.length > 0 ? (
                  <Select
                    value={selectedModel || ''}
                    onValueChange={handleModelChange}
                  >
                    <SelectTrigger className="h-8 pl-2 pr-7 text-xs w-auto rounded-full hover:bg-primary/90">
                      <div className="flex items-center gap-1 relative pr-4">
                        <Settings className="h-3 w-3" />
                        <span className="truncate">
                          {availableModels.find(m => m.nome_original === selectedModel)?.nome_fantasia || 'Selecione'}
                        </span>
                        <ChevronDown className="h-3 w-3 opacity-50" />
                      </div>
                    </SelectTrigger>
                    <SelectContent>
                      {availableModels.map(model => (
                        <SelectItem
                          key={model.nome_original}
                          value={model.nome_original}
                          className="text-sm"
                        >
                          <div className="flex flex-col">
                            <span className="font-medium">{model.nome_fantasia}</span>
                            <span className="text-xs text-muted-foreground">
                              {model.descricao}
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Badge variant="secondary" className="text-xs">
                    Carregando modelos...
                  </Badge>
                )}
              </div>
            </div>
          ) : (
            <ScrollArea className="flex-1">
              <div className="max-w-4xl mx-auto">
                {messages.map((message) => (
                  <ChatMessage
                    key={message.id}
                    role={message.role}
                    content={message.content}
                    timestamp={message.timestamp}
                    file={message.file}
                  />
                ))}
                {isLoading && (
                  <ChatMessage
                    role="assistant"
                    content=""
                    timestamp={new Date()}
                    isTyping={true}
                  />
                )}
              </div>
            </ScrollArea>
          )}

          <div className="border-t border-border bg-background p-4">
            <ChatInput
              value={inputValue}
              onChange={setInputValue}
              onSend={handleSendMessage}
              onFileUpload={handleFileUpload}
              isLoading={isLoading}
              uploadedFile={uploadedFile}
              onRemoveFile={handleRemoveFile}
              selectedModel={selectedModel}
              availableModels={availableModels}
              onModelChange={handleModelChange}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;