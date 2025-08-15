import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button, } from '@/components/ui/button';
import { Badge, } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChatInput } from '@/components/ChatInput';
import { ChatMessage } from '@/components/ChatMessage';
import { PDFService } from '@/services/pdfService';
import { llamaService } from '@/services/llamaService';
import { fileService } from '@/services/fileService';
import { useToast } from '@/hooks/use-toast';
import { Sparkles, Settings, Zap, Rocket, ChevronDown } from 'lucide-react';
import { useAuth } from '../auth/authProvider';
import LoadingSpinner from '@/components/loading-spinner';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"


interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  file?: File;
}

type AIModel = 'light' | 'pro';

const Index = () => {
  const {
    isAuthenticated,
    user,
    login,
    logout,
    isLoading: authLoading,
    fetchUserData
  } = useAuth();

  const [backendData, setBackendData] = useState<any>(null); // Novo estado para dados do back-end
  const [showDebugPanel, setShowDebugPanel] = useState(false); // Novo estado para painel de debug



  // Novo efeito para logar dados quando o usuário autenticar
  useEffect(() => {
    if (isAuthenticated && user) {
      console.log('=== DADOS DE AUTENTICAÇÃO ===');
      console.log('Usuário MSAL:', user);

      // Busca dados do back-end automaticamente
      fetchUserData()
        .then(data => {
          console.log('Dados do back-end (/auth/login):', data);
          setBackendData(data);
        })
        .catch(error => {
          console.error('Erro ao buscar dados do back-end:', error);
        });
    }
  }, [isAuthenticated, user]);

  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [llamaConnected, setLlamaConnected] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [aiModel, setAiModel] = useState<AIModel>('light');
  const [isModelChanging, setIsModelChanging] = useState(false);

  const { toast } = useToast();
  const pdfService = new PDFService();

  React.useEffect(() => {
    if (isAuthenticated) {
      checkLlamaConnection();
    }
  }, [isAuthenticated]);

  const checkLlamaConnection = async () => {
    const connected = await llamaService.checkConnection();
    setLlamaConnected(connected);
  };

  const handleModelChange = async (value: AIModel) => {
    if (value === aiModel) return;

    setIsModelChanging(true);
    try {
      setAiModel(value);
      toast({
        title: `Modelo alterado para ${value === 'light' ? 'Light' : 'Pro'}`,
        description: value === 'light'
          ? 'Usando modelo rápido para tarefas cotidianas'
          : 'Usando modelo avançado para análises complexas',
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Não foi possível alterar o modelo",
      });
    } finally {
      setIsModelChanging(false);
    }
  };

  const handleFileUpload = async (file: File) => {
    setUploadedFile(file);
    toast({
      title: "Arquivo anexado!",
      description: `${file.name} está pronto para ser processado junto com sua próxima mensagem.`,
    });
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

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
      if (uploadedFile) {
        if (!fileService.isSupportedFile(uploadedFile)) {
          toast({
            variant: "destructive",
            title: "Arquivo não suportado",
            description: "Este tipo de arquivo não é suportado. Use PDFs, imagens, documentos Word ou planilhas Excel.",
          });
          return;
        }

        const fileInfo = fileService.detectFileType(uploadedFile);

        if (fileInfo.category === 'pdf') {
          try {
            const extractedText = await pdfService.extractText(uploadedFile);
            const formattedText = pdfService.formatText(extractedText);
            const fileContext = fileService.generateFileContext(uploadedFile);
            const fullContext = `${fileContext}\n\n**TEXTO EXTRAÍDO:**\n${formattedText}`;
            llamaService.setDocumentContext(fullContext);
          } catch (pdfError) {
            const fileContext = fileService.generateFileContext(uploadedFile);
            const errorContext = `${fileContext}\n\n**ERRO:** Não foi possível extrair texto do PDF.`;
            llamaService.setDocumentContext(errorContext);
          }
        } else {
          const fileContext = fileService.generateFileContext(uploadedFile);
          llamaService.setDocumentContext(fileContext);
        }
      }

      const response = await llamaService.generateResponse(inputValue, aiModel);

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMessage]);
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
    llamaService.clearConversation();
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

      {/* Botão de debug flutuante */}
      <button
        onClick={() => setShowDebugPanel(!showDebugPanel)}
        className="fixed bottom-4 right-4 bg-blue-600 text-white p-2 rounded-full shadow-lg z-50"
      >
        <Settings className="h-5 w-5" />
      </button>

      {/* Painel de debug */}
      {showDebugPanel && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-end">
          <div className="bg-white w-full max-w-md p-4 overflow-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Debug Console</h2>
              <button
                onClick={() => setShowDebugPanel(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>

            <div className="space-y-6">
              <section>
                <h3 className="font-semibold mb-2">Dados do Usuário (MSAL)</h3>
                <pre className="bg-gray-100 p-3 rounded text-sm overflow-x-auto">
                  {JSON.stringify(user, null, 2)}
                </pre>
              </section>

              <section>
                <h3 className="font-semibold mb-2">Dados do Back-end (/auth/login)</h3>
                {backendData ? (
                  <pre className="bg-gray-100 p-3 rounded text-sm overflow-x-auto">
                    {JSON.stringify(backendData, null, 2)}
                  </pre>
                ) : (
                  <p className="text-gray-500">Nenhum dado recebido ainda</p>
                )}
              </section>

              <section>
                <h3 className="font-semibold mb-2">Testar Conexão</h3>
                <Button
                  onClick={async () => {
                    try {
                      const data = await fetchUserData();
                      setBackendData(data);
                      toast({
                        title: "Conexão bem-sucedida!",
                        description: "Dados atualizados do back-end",
                      });
                    } catch (error) {
                      toast({
                        variant: "destructive",
                        title: "Erro na conexão",
                        description: error instanceof Error ? error.message : "Erro desconhecido",
                      });
                    }
                  }}
                  className="w-full"
                >
                  Recarregar dados do back-end
                </Button>
              </section>
            </div>
          </div>
        </div>
      )}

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
                    {llamaConnected ? (
                      <div className="flex items-center gap-1">
                        <Select
                          value={aiModel}
                          onValueChange={(value: AIModel) => handleModelChange(value)}
                          disabled={isModelChanging}
                        >
                          <SelectTrigger className="h-6 pl-2 pr-7 text-xs w-auto rounded-full hover:bg-primary/90">
                            <div className="flex items-center gap-1 relative pr-4">
                              {aiModel === 'light' ? (
                                <Zap className="h-3 w-3 text-yellow-300" />
                              ) : (
                                <Rocket className="h-3 w-3 text-purple-300" />
                              )}
                              <span className="truncate">
                                CIMAGPT {aiModel === 'light' ? 'Light' : 'Pro'}
                              </span>
                            </div>
                          </SelectTrigger>
                          <SelectContent className="min-w-0 w-auto">
                            <SelectItem value="light" className="text-xs pl-2 pr-4">
                              <div className="flex items-center gap-2 w-full">
                                <Zap className="h-3 w-3 text-yellow-500" />
                                <span>CIMAGPT Light</span>
                              </div>
                            </SelectItem>
                            <SelectItem value="pro" className="text-xs pl-2 pr-4">
                              <div className="flex items-center gap-2 w-full">
                                <Rocket className="h-3 w-3 text-purple-500" />
                                <span>CIMAGPT Pro</span>
                              </div>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    ) : (
                      <Badge variant="secondary" className="text-xs">
                        Modo de demonstração
                      </Badge>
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
                onClick={checkLlamaConnection}
                className="hover:bg-primary/10 transition-colors"
              >
                <Settings className="h-4 w-4 text-white" />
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
                {!llamaConnected && (
                  <Card className="p-4 bg-warning/5 border-warning/20 mb-6">
                    <p className="text-sm text-warning-foreground">
                      ⚠️ Llama 3 não está conectado. Usando modo de demonstração.
                    </p>
                  </Card>
                )}

                {llamaConnected && (
                  <div className="grid grid-cols-2 gap-4 mt-8 w-full max-w-md mx-auto">
                    <Card
                      className={`p-4 cursor-pointer transition-all ${aiModel === 'light' ? 'bg-background border-primary' : 'bg-transparent border-transparent hover:bg-accent/50'}`}
                      onClick={() => handleModelChange('light')}
                    >
                      <div className="flex flex-col items-center gap-2">
                        <Zap className="h-6 w-6 text-yellow-500" />
                        <h3 className="font-medium">CIMAGPT Light</h3>
                        <p className="text-sm text-muted-foreground">
                          Modelo rápido ideal para emails, respostas curtas e tarefas do dia a dia.
                        </p>
                        <Badge variant="secondary" className="mt-2">
                          Velocidade priorizada
                        </Badge>
                      </div>
                    </Card>
                    <Card
                      className={`p-4 cursor-pointer transition-all ${aiModel === 'pro' ? 'bg-background border-primary' : 'bg-transparent border-transparent hover:bg-accent/50'}`}
                      onClick={() => handleModelChange('pro')}
                    >
                      <div className="flex flex-col items-center gap-2">
                        <Rocket className="h-6 w-6 text-purple-500" />
                        <h3 className="font-medium">CIMAGPT Pro</h3>
                        <p className="text-sm text-muted-foreground">
                          Modelo avançado para análises complexas, relatórios e tarefas especializadas.
                        </p>
                        <Badge variant="secondary" className="mt-2">
                          Precisão máxima
                        </Badge>
                      </div>
                    </Card>
                  </div>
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
                    aiModel={aiModel}
                  />
                ))}
                {isLoading && (
                  <ChatMessage
                    role="assistant"
                    content=""
                    timestamp={new Date()}
                    isTyping={true}
                    aiModel={aiModel}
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
              aiModel={aiModel}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;