import React, { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChatInput, ChatInputHandle } from '@/components/ChatInput';
import { ChatMessage } from '@/components/ChatMessage';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '../auth/authProvider';
import LoadingSpinner from '@/components/loading-spinner';
import { apiService } from '@/services/apiService';
import { loginWithRedirect } from '../services/authService';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Settings, ChevronDown, RotateCcw, Plus } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  file?: File;
}

interface ChatItem {
  id_chat: string;
  nome_chat: string;
}

interface ModelCardProps {
  model: {
    nome_original: string;
    nome_fantasia: string;
    descricao: string;
  };
  isSelected: boolean;
  onSelect: () => void;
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
  const [availableModels, setAvailableModels] = useState<{
    modelos: Array<{
      nome_original: string;
      nome_fantasia: string;
      descricao: string;
    }>
  } | null>(null);
  const [inputFocused, setInputFocused] = useState(false);
  const [isFileLoading, setIsFileLoading] = useState(false);

  const { toast } = useToast();

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatInputRef = useRef<ChatInputHandle>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Função para resetar a altura do input
  const resetInputHeight = () => {
    if (chatInputRef.current) {
      chatInputRef.current.resetHeight();
    }
  };

  // Função para rolar até o final
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Efeito para rolar sempre que as mensagens mudarem
  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);


  const ModelCard: React.FC<ModelCardProps> = ({ model, isSelected, onSelect }) => (
    <Card
      onClick={onSelect}
      className={`p-6 cursor-pointer transition-all border-2 flex flex-col h-full ${isSelected
        ? '/50 border-primary shadow-md'
        : 'bg-transparent border-border/20 hover:border-primary/50 hover:shadow-sm'
        }`}
      style={{ aspectRatio: '1/1' }}
    >
      <h3 className="font-medium text-lg mb-2">{model.nome_fantasia}</h3>
      <p className="text-sm text-muted-foreground flex-grow">{model.descricao}</p>
    </Card>
  );

  const loadInitialData = async () => {
    try {
      const modelsResponse = await apiService.listModels();
      setAvailableModels(modelsResponse);
      if (modelsResponse?.modelos?.length > 0) {
        setSelectedModel(modelsResponse.modelos[0].nome_original);
      }

      const chats = await apiService.listChats();
      if (chats.chats.length > 0) {
        const mostRecentChat = chats.chats[0];
        await handleChatSelect(mostRecentChat.id_chat);
      }
    } catch (error) {
      console.error("Error loading data:", error);
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Não foi possível carregar os dados iniciais.",
      });
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadInitialData();
    }
  }, [isAuthenticated]);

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

  const handleModelChange = async (modelId: string) => {
    setSelectedModel(modelId);
    if (availableModels?.modelos) {
      const model = availableModels.modelos.find(m => m.nome_original === modelId);
      if (model) {
        toast({
          title: `Modelo alterado para ${model.nome_fantasia}`,
          description: model.descricao,
        });
      }
    }
  };

  const handleFileUpload = async (file: File) => {
    try {
      let targetChatId = currentChatId;

      // Se não há chat atual, cria um novo
      if (!targetChatId) {
        setIsFileLoading(true);
        try {
          // Cria um novo chat com nome baseado no arquivo
          const nomeChat = `Chat com ${file.name.split('.')[0]}`; // Remove extensão
          const newChat = await apiService.createChat(nomeChat);
          targetChatId = newChat.id_chat;
          setCurrentChatId(targetChatId);
          console.log("Novo chat criado:", targetChatId);

          // Aguarda um pouco para garantir persistência
          await new Promise(resolve => setTimeout(resolve, 50));
        } catch (error) {
          console.error("Erro ao criar chat:", error);
          toast({
            variant: "destructive",
            title: "Erro",
            description: "Não foi possível criar um novo chat para o arquivo.",
          });
          setIsFileLoading(false);
          return;
        }
      }

      // Agora faz o upload do arquivo para o chat (existente ou recém-criado)
      await apiService.uploadFile(targetChatId, file);
      setUploadedFile(file);
      toast({
        title: "Arquivo anexado!",
        description: `${file.name} foi enviado com sucesso.`,
      });
    } catch (error: any) {
      console.error("Erro no upload:", error);

      let errorMessage = "Não foi possível enviar o arquivo.";
      if (error.message.includes("404")) {
        errorMessage = "Chat não encontrado após criação. Tente novamente.";
      } else if (error.message.includes("401")) {
        errorMessage = "Sessão expirada. Faça login novamente.";
      }

      toast({
        variant: "destructive",
        title: "Erro",
        description: errorMessage,
      });
    } finally {
      setIsFileLoading(false);
    }
  };

  const handleCreateNewChat = async () => {
    try {
      setIsLoading(true);
      const newChat = await apiService.createChat("Novo Chat");
      setCurrentChatId(newChat.id_chat);
      setMessages([]);
      setInputValue('');
      setUploadedFile(null);

      toast({
        title: "Novo chat criado!",
        description: "Agora você pode enviar mensagens e arquivos.",
      });
    } catch (error) {
      console.error("Erro ao criar chat:", error);
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Não foi possível criar um novo chat.",
      });
    } finally {
      setIsLoading(false);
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
    setInputFocused(false);

    // Resetar a altura do input após enviar a mensagem
    resetInputHeight();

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
    setInputFocused(false);
    resetInputHeight();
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
      <div className="min-h-screen flex items-center justify-center  ">
        <Card className="p-8 max-w-md w-full text-center">
          <div className="mb-6">
            <img src="/cimatec.png" alt="CIMAGPT" className="mx-auto h-16" />
          </div>
          <h1 className="text-2xl font-bold mb-4">Bem-vindo ao CIMAGPT</h1>
          <p className="text-muted-foreground mb-6">
            Por favor, faça login para acessar o sistema de IA.
          </p>
          <Button
            onClick={loginWithRedirect}
            className="w-full bg-slate-500 hover:bg-neutral-400"
            size="lg"
          >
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

    <div className="min-h-screen  flex flex-col">
      {/* Altere para w-full e max-w-6xl para mais largura */}
      <div className="flex flex-col h-screen max-w-6xl mx-auto w-full px-6 "> {/* Adicione  aqui */}
        {/* Header Fixo - ajuste a largura */}
        <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between p-6 border-b border-border/30 /95 backdrop-blur-sm"> {/* Mude para  */}
          <div className="flex items-center gap-3 max-w-6xl mx-auto w-full justify-between px-6 "> {/* Adicione  aqui */}
            <div className="flex items-center gap-3">
              <div className="h-6 w-px bg-border/30"></div>
              <div className="flex items-center gap-2">
                {/* <img
                  src="/cimabot.png"
                  alt="CIMARobot"
                  className="h-24 w-24 object-contain"
                /> */}
                <div className="flex flex-col items-start">
                  <img
                    src="/cimagptlogolaranja.png"
                    alt="CIMARobot Logo"
                    className="w-48 h-12"
                  />
                  {availableModels?.modelos?.length > 0 && (
                    <Select
                      value={selectedModel || ''}
                      onValueChange={handleModelChange}
                    >
                      <SelectTrigger className="h-6 pl-2 pr-7 text-xs w-auto rounded-full hover:bg-primary/10 border-border/30 bg-transparent">
                        <div className="flex items-center gap-1 relative pr-4">
                          <span className="truncate text-muted-foreground">
                            {availableModels.modelos.find(m => m.nome_original === selectedModel)?.nome_fantasia || 'Selecione'}
                          </span>
                          <ChevronDown className="h-3 w-3 opacity-50" />
                        </div>
                      </SelectTrigger>
                      <SelectContent className="bg-background border border-border shadow-lg">
                        {availableModels.modelos.map(model => (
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
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-sm text-muted-foreground">
                Bem-vindo, {user?.name || 'Usuário'}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  localStorage.removeItem('authToken');
                  window.location.reload();
                }}
                className="text-muted-foreground hover:text-white"
              >
                Sair
              </Button>
            </div>
          </div>
        </header>

        {/* Chat Area com scroll - padding top para o header fixo */}
        <div
          ref={chatContainerRef}
          className="flex-1 flex flex-col pt-20 pb-52"
        >
          <div className="flex-1 overflow-y-auto px-4 "> {/* Adicione  aqui */}
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full"> {/* Adicione  aqui */}
                <div className={`text-center mb-64 max-w-md mx-auto p-4 transition-all duration-300 ${inputFocused ? 'mt-[0px]' : ''}`}>
                  <img
                    src="/cimabot.png"
                    alt="CIMARobot"
                    className="h-24 w-24 mx-auto mb-4 object-contain"
                  />
                  <h1 className="text-3xl font-deepseek-title text-foreground mb-4">
                    Olá, Eu sou o CimaGPT.
                  </h1>
                  <p className="text-muted-foreground">
                    Como posso lhe ajudar hoje?
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4 "> {/* Adicione  aqui */}
                {messages.map((message) => (
                  <ChatMessage
                    key={message.id}
                    role={message.role}
                    content={message.content}
                    timestamp={message.timestamp}
                    file={message.file}
                    selectedModel={selectedModel}
                    availableModels={availableModels?.modelos || []}
                  />
                ))}
                {isLoading && (
                  <ChatMessage
                    role="assistant"
                    content=""
                    timestamp={new Date()}
                    isTyping={true}
                    selectedModel={selectedModel}
                    availableModels={availableModels?.modelos || []}
                  />
                )}
                {/* Elemento invisível para scroll automático */}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
        </div>

        {/* Input Area - Posicionamento condicional */}
        <div className={`fixed ${messages.length === 0 ? 'inset-0 flex items-center justify-center' : 'bottom-0 left-0 right-0'} z-40 pointer-events-none `}> {/* Adicione  aqui */}
          <div className={`${messages.length === 0 ? 'max-w-4xl w-full px-6 pt-20' : 'max-w-4xl mx-auto px-6 pt-2 relative'} pointer-events-auto `}> {/* Adicione  aqui */}
            {messages.length > 0 && (
              <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 z-40">
                <Button
                  onClick={handleCreateNewChat}
                  variant="ghost"
                  size="sm"
                  className="flex items-center gap-2 h-9 px-4 rounded-full bg-blue-100/50 hover:bg-blue-100 text-blue-700 border border-blue-200/50 shadow-md"
                  disabled={isLoading}
                >
                  <Plus className="h-4 w-4" />
                  {isLoading ? "Criando..." : "New chat"}
                </Button>
              </div>
            )}

            <ChatInput
              ref={chatInputRef}
              value={inputValue}
              onChange={setInputValue}
              onSend={handleSendMessage}
              onFileUpload={handleFileUpload}
              isLoading={isLoading}
              isFileLoading={isFileLoading} // ← Adicione esta linha
              uploadedFile={uploadedFile}
              onRemoveFile={handleRemoveFile}
              selectedModel={selectedModel || ''}
              availableModels={availableModels?.modelos || []}
              onModelChange={handleModelChange}
              centerMode={messages.length === 0}
              onFocusChange={setInputFocused}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;