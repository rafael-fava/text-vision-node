import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChatSidebar } from '@/components/ChatSidebar';
import { ChatInput } from '@/components/ChatInput';
import { ChatMessage } from '@/components/ChatMessage';
import { TestComponent } from '@/components/TestComponent';
import { PDFService } from '@/services/pdfService';
import { llamaService } from '@/services/llamaService';
import { useToast } from '@/hooks/use-toast';
import { Bot, Sparkles, Settings, Menu } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  file?: File;
}

interface ChatItem {
  id: string;
  title: string;
  date: string;
  type: 'pdf' | 'image' | 'text';
}

const Index = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [llamaConnected, setLlamaConnected] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatItem[]>([]);
  const [selectedChatId, setSelectedChatId] = useState<string>();
  const [showSidebar, setShowSidebar] = useState(true);
  const [showTestComponent, setShowTestComponent] = useState(false);

  const { toast } = useToast();
  const pdfService = new PDFService();

  React.useEffect(() => {
    checkLlamaConnection();
  }, []);

  const checkLlamaConnection = async () => {
    console.log('🔍 Verificando conexão com Llama...');
    const connected = await llamaService.checkConnection();
    console.log('📡 Status da conexão Llama:', connected);
    setLlamaConnected(connected);
  };

  const handleFileUpload = async (file: File) => {
    console.log('📎 Arquivo selecionado:', {
      name: file.name,
      type: file.type,
      size: file.size,
      lastModified: new Date(file.lastModified).toISOString()
    });

    setUploadedFile(file);

    toast({
      title: "Arquivo anexado!",
      description: `${file.name} está pronto para ser processado junto com sua próxima mensagem.`,
    });
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    console.log('🚀 Iniciando envio de mensagem...', {
      inputValue: inputValue.substring(0, 100) + '...',
      hasFile: !!uploadedFile,
      fileName: uploadedFile?.name
    });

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
      // Se há arquivo anexado, extrair contexto e definir no serviço
      if (uploadedFile) {
        console.log('📎 Processando arquivo anexado:', uploadedFile.name, uploadedFile.type);

        if (uploadedFile.type === 'application/pdf') {
          console.log('📄 Extraindo texto do PDF para enviar ao Llama...');
          try {
            const extractedText = await pdfService.extractText(uploadedFile);
            const formattedText = pdfService.formatText(extractedText);
            console.log('✅ Texto extraído e formatado:', formattedText.length, 'caracteres');
            console.log('📝 Primeiros 200 caracteres:', formattedText.substring(0, 200) + '...');

            // Definir o contexto do documento no serviço
            llamaService.setDocumentContext(formattedText);
          } catch (pdfError) {
            console.error('❌ Erro ao extrair texto do PDF:', pdfError);
            const errorContext = `[ERRO AO PROCESSAR PDF: ${uploadedFile.name}]`;
            llamaService.setDocumentContext(errorContext);
          }
        } else if (uploadedFile.type.startsWith('image/')) {
          console.log('🖼️ Processando imagem...');
          // Para imagens, adicionar informações básicas
          const imageContext = `[IMAGEM ANEXADA: ${uploadedFile.name}, tipo: ${uploadedFile.type}, tamanho: ${(uploadedFile.size / 1024).toFixed(1)}KB]
          
Nota: Para análise completa de imagens, seria necessário OCR ou modelo de visão computacional.`;
          llamaService.setDocumentContext(imageContext);
        } else {
          console.log('📄 Arquivo de tipo desconhecido:', uploadedFile.type);
          const fileContext = `[ARQUIVO ANEXADO: ${uploadedFile.name}, tipo: ${uploadedFile.type}, tamanho: ${(uploadedFile.size / 1024).toFixed(1)}KB]`;
          llamaService.setDocumentContext(fileContext);
        }
      } else {
        console.log('📝 Nenhum arquivo anexado, enviando apenas texto');
      }

      console.log('🤖 Enviando para Llama com contexto de conversa');
      const response = await llamaService.generateResponse(inputValue);

      console.log('✅ Resposta recebida do Llama:', response.length, 'caracteres');

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('❌ Erro ao processar mensagem:', error);
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Não foi possível enviar a mensagem.",
      });
    } finally {
      setIsLoading(false);
      setUploadedFile(null);
      console.log('✅ Processamento concluído');
    }
  };

  const handleNewChat = () => {
    setMessages([]);
    setInputValue('');
    setUploadedFile(null);
    setSelectedChatId(undefined);
    // Limpar o contexto da conversa no serviço
    llamaService.clearConversation();
  };

  const handleSelectChat = (chatId: string) => {
    setSelectedChatId(chatId);
    // Aqui você carregaria as mensagens do chat selecionado
  };

  const handleRemoveFile = () => {
    setUploadedFile(null);
  };

  return (
    <div className="min-h-screen bg-gradient-subtle flex">
      {/* Sidebar */}
      {showSidebar && (
        <ChatSidebar
          onNewChat={handleNewChat}
          chatHistory={chatHistory}
          selectedChatId={selectedChatId}
          onSelectChat={handleSelectChat}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="flex h-16 items-center px-6">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowSidebar(!showSidebar)}
                className="lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </Button>

              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Bot className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h1 className="text-lg font-semibold">PDF Transcriptor AI</h1>
                  <Badge variant={llamaConnected ? "default" : "secondary"} className="text-xs">
                    {llamaConnected ? 'Llama 3 Conectado' : 'Modo Demonstração'}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="ml-auto flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowTestComponent(!showTestComponent)}
              >
                🧪 Teste
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={checkLlamaConnection}
              >
                <Settings className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </header>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col">
          {showTestComponent ? (
            <TestComponent />
          ) : messages.length === 0 ? (
            // Welcome Screen
            <div className="flex-1 flex flex-col items-center justify-center p-8">
              <div className="text-center max-w-2xl">
                <div className="flex items-center justify-center gap-3 mb-6">
                  <div className="p-4 rounded-full bg-primary/10">
                    <Sparkles className="h-12 w-12 text-primary" />
                  </div>
                </div>
                <h2 className="text-3xl font-bold mb-4">
                  Olá! Sou o PDF Transcriptor AI
                </h2>
                <p className="text-lg text-muted-foreground mb-8">
                  Como posso ajudá-lo hoje? Você pode fazer upload de PDFs, imagens ou outros documentos.
                </p>

                {!llamaConnected && (
                  <Card className="p-4 bg-warning/5 border-warning/20 mb-6">
                    <p className="text-sm text-warning-foreground">
                      ⚠️ Llama 3 não está conectado. Usando modo de demonstração.
                    </p>
                  </Card>
                )}
              </div>
            </div>
          ) : (
            // Messages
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

          {/* Input Area */}
          <div className="border-t border-border bg-background p-4">
            <ChatInput
              value={inputValue}
              onChange={setInputValue}
              onSend={handleSendMessage}
              onFileUpload={handleFileUpload}
              isLoading={isLoading}
              uploadedFile={uploadedFile}
              onRemoveFile={handleRemoveFile}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
