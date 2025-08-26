import React, { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChatInput, ChatInputHandle } from '@/components/ChatInput';
import { ChatMessage } from '@/components/ChatMessage';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '../auth/authProvider';
import LoadingSpinner from '@/components/loading-spinner';
import { apiService } from '@/services/apiService';
import { loginWithRedirect } from '../services/authService';

import { ChevronDown, DollarSign, Sparkles, Check, Zap, Brain } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  file?: File;
}


const Index = () => {
  const {
    isAuthenticated,
    user,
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
  const [isModelSelectorOpen, setIsModelSelectorOpen] = useState(false);

  const { toast } = useToast();

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatInputRef = useRef<ChatInputHandle>(null);
  const modelSelectorRef = useRef<HTMLDivElement>(null);


  // Função para retornar o ícone baseado no modelo específico
  const getModelIcon = (modelName: string) => {
    if (modelName === 'gpt-4o-mini') {
      return <Zap className="h-4 w-4 text-yellow-500" />;
    } else if (modelName === 'gpt-4.1-mini') {
      return <DollarSign className="h-4 w-4 text-purple-500" />;
    } else if (modelName === 'gpt-4.1') { // Substitua pelo nome real do seu terceiro modelo
      return <Brain className="h-4 w-4 text-blue-500" />;
    }
    return <Sparkles className="h-4 w-4 text-primary" />;
  };

  const resetInputHeight = () => {
    if (chatInputRef.current) {
      chatInputRef.current.resetHeight();
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modelSelectorRef.current && !modelSelectorRef.current.contains(event.target as Node)) {
        setIsModelSelectorOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const ModelOption: React.FC<{ model: any, isSelected: boolean, onSelect: () => void }> = ({ model, isSelected, onSelect }) => (
    <div
      onClick={onSelect}
      className={`flex items-start p-3 cursor-pointer rounded-lg  ${isSelected
        ? 'bg-none border border-primary/20'
        : 'hover:bg-none'
        }`}
    >
      <div className="flex-shrink-0 mt-0.5">
        {isSelected ? (
          <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
            <Check className="h-3 w-3 text-primary-foreground" />
          </div>
        ) : (
          <div className="w-5 h-3 rounded-full " />
        )}
      </div>
      <div className="ml-3 flex-1">
        <div className="flex items-center">
          <Sparkles className="h-4 w-4 mr-2" />
          <span className="font-medium">{model.nome_fantasia}</span>
        </div>
        <p className="text-sm text-muted-foreground mt-1">{model.descricao}</p>
      </div>
    </div>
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
    setIsModelSelectorOpen(false);

    if (availableModels?.modelos) {
      const model = availableModels.modelos.find(m => m.nome_original === modelId);
    }
  };

  const handleFileUpload = async (file: File) => {
    try {
      let targetChatId = currentChatId;

      if (!targetChatId) {
        setIsFileLoading(true);
        try {
          const nomeChat = `Chat com ${file.name.split('.')[0]}`;
          const newChat = await apiService.createChat(nomeChat);
          targetChatId = newChat.id_chat;
          setCurrentChatId(targetChatId);
          console.log("Novo chat criado:", targetChatId);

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

  // Na sua página principal, atualize o handleSendMessage:
  const handleSendMessage = async () => {
    if (!inputValue.trim()) {
      toast({
        title: "Atenção",
        description: "Por favor, digite uma mensagem",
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

      // Resetar a altura do input após o envio ser completado
      setTimeout(() => {
        if (chatInputRef.current) {
          chatInputRef.current.resetHeight();
        }
      }, 100);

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

  // Na sua página principal, adicione este useEffect:
  useEffect(() => {
    // Resetar altura do input quando o modo mudar
    if (chatInputRef.current) {
      setTimeout(() => {
        chatInputRef.current?.resetHeight();
      }, 100);
    }
  }, [messages.length]); // Isso detecta quando mudamos de centerMode para bottom mode


  const handleRemoveFile = () => {
    setUploadedFile(null);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center ">
        <LoadingSpinner />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center  bg-azulclaro ">
        <Card className="p-8 max-w-md w-full text-center ">
          <div className="mb-6">
            <img src="/fieb.png" alt="CIMAGPT" className="mx-auto h-24" />
          </div>
          <h1 className="text-2xl font-semibold  mb-4 text-black font-deepseek">Bem-vindo ao CIMAGPT</h1>
          <p className="text-muted-foreground mb-6">
            Por favor, faça login para acessar o sistema de IA.
          </p>
          <Button
            onClick={loginWithRedirect}
            className="w-full bg-azulcimatec hover:bg-[#164194]"
            size="lg"
          >
            <img
              src="/microsoft-logo.png"
              alt="Microsoft"
              className="h-4 mr-2 "
            />
            Entrar com Microsoft
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col ">
      <header className="fixed top-0 left-0 right-0 z-50 bg-transparent backdrop-blur-md shadow-xl">
        <div className="flex items-center justify-between max-w-4xl mx-auto w-full px-6 py-3">
          {/* Logo e seletor de modelos lado a lado */}
          <div className="flex items-center gap-4">
            {/* Logo */}
            <img
              src="/cimagp-final.png"
              alt="CIMAGPT Logo"
              className="w-36 h-8"
            />

            {/* Seletor de modelos colado à direita da logo */}
            <div className="relative" ref={modelSelectorRef}>
              <Button
                variant="outline"
                className="h-8 pl-2 pr-2 text-xs rounded-full flex items-center gap-2 border-border/50 bg-transparent hover:bg-transparent hover:text-foreground text-sm text-black font-deepseek-small"
                onClick={() => setIsModelSelectorOpen(!isModelSelectorOpen)}
              >
                {selectedModel ? getModelIcon(selectedModel) : <Sparkles className="h-3 w-3 text-primary" />}
                <span className="max-w-[120px] truncate">
                  {availableModels?.modelos?.find(m => m.nome_original === selectedModel)?.nome_fantasia || 'Selecione um modelo'}
                </span>
                <ChevronDown className={`h-3 w-3 opacity-50 transition-transform ${isModelSelectorOpen ? 'rotate-180' : ''}`} />
              </Button>

              {isModelSelectorOpen && (
                <Card className="absolute rounded-3xl top-full left-0 mt-1 w-80 p-1 z-50 shadow-lg border-border/50 bg-background text-sm text-black font-deepseek-small">
                  <ScrollArea className="h-fit max-h-64">
                    <div className="space-y-0.5">
                      {availableModels?.modelos?.map(model => (
                        <div
                          key={model.nome_original}
                          onClick={() => handleModelChange(model.nome_original)}
                          className={`flex items-center p-2 cursor-pointer rounded-md transition-colors ${selectedModel === model.nome_original
                            ? 'bg-primary/10'
                            : 'hover:bg-white'
                            }`}
                        >
                          <div className="flex-shrink-0 mr-2">
                            {selectedModel === model.nome_original ? (
                              <div className="w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                                <Check className="h-3 w-3 text-primary-foreground" />
                              </div>
                            ) : (
                              <div className="w-4 h-4 rounded-full border border-border" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center">
                              {getModelIcon(model.nome_original)}
                              <span className="text-xs text-black font-deepseek-small truncate ml-1.5">{model.nome_fantasia}</span>
                            </div>
                            <p className="text-xs text-muted-foreground truncate mt-0.5 text-black font-deepseek-small">{model.descricao}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </Card>
              )}
            </div>
          </div>

          {/* Informações do usuário no canto direito */}
          <div className="flex items-center gap-4">
            <div className="text-sm text-black font-deepseek-small">
              Bem-vindo, {user?.name || 'Usuário'}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                localStorage.removeItem('authToken');
                window.location.reload();
              }}
              className="text-white font-deepseek-small hover:text-white bg-azulcimatec"
            >
              Sair
            </Button>
          </div>
        </div>
      </header>

      <div className="flex flex-col h-screen">
        <div className="flex-1 flex flex-col mt-16 mb-32 max-w-4xl mx-auto w-full px-4 overflow-hidden">

          <div className="flex-1 overflow-y-auto">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full">
                <div className={`text-center mb-72 max-w-md mx-auto p-2 transition-all duration-300 ${inputFocused ? 'mt-[0px]' : ''}`}>
                  <img
                    src="/cimabot.png"
                    alt="CIMARobot"
                    className="h-24 w-24 mx-auto mb-4 object-contain"
                  />
                  <h1 className="text-3xl italic text-deepseek-body ita text-foreground mb-8">
                    Olá, Eu sou o CimaGPT.
                  </h1>
                  <p className="text-muted-foreground">
                    Como posso lhe ajudar hoje?
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4 overflow-hidden">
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
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
        </div>

        <div className={`fixed ${messages.length === 0 ? 'inset-0 flex items-center justify-center' : 'bottom-0 left-0 right-0'} z-40 pointer-events-none`}>
          <div className={`${messages.length === 0 ? 'max-w-4xl w-full px-6 pt-20' : 'max-w-4xl mx-auto px-6 pt-2 relative'} pointer-events-auto`}>
            <ChatInput
              ref={chatInputRef}
              value={inputValue}
              onChange={setInputValue}
              onSend={handleSendMessage}
              onFileUpload={handleFileUpload}
              isLoading={isLoading}
              isFileLoading={isFileLoading}
              uploadedFile={uploadedFile}
              onRemoveFile={handleRemoveFile}
              selectedModel={selectedModel || ''}
              availableModels={availableModels?.modelos || []}
              onModelChange={handleModelChange}
              centerMode={messages.length === 0}
              onFocusChange={setInputFocused}
              onNewChat={handleCreateNewChat}
              hasMessages={messages.length > 0}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;