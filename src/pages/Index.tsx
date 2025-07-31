import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChatSidebar } from '@/components/ChatSidebar';
import { ChatInput } from '@/components/ChatInput';
import { ChatMessage } from '@/components/ChatMessage';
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
  
  const { toast } = useToast();
  const pdfService = new PDFService();

  React.useEffect(() => {
    checkLlamaConnection();
  }, []);

  const checkLlamaConnection = async () => {
    const connected = await llamaService.checkConnection();
    setLlamaConnected(connected);
  };

  const handleFileUpload = async (file: File) => {
    setUploadedFile(file);
    
    // Se for PDF, extrair texto automaticamente
    if (file.type === 'application/pdf') {
      try {
        const text = await pdfService.extractText(file);
        const formattedText = pdfService.formatText(text);
        
        // Adicionar mensagem do usuário com arquivo
        const userMessage: Message = {
          id: Date.now().toString(),
          role: 'user',
          content: `Arquivo carregado: ${file.name}`,
          timestamp: new Date(),
          file: file
        };
        
        setMessages(prev => [...prev, userMessage]);
        
        // Adicionar mensagem automática da IA com o texto extraído
        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: `PDF processado com sucesso! Extraí ${formattedText.split(/\s+/).length} palavras.\n\nTexto extraído:\n\n${formattedText.slice(0, 500)}${formattedText.length > 500 ? '...' : ''}`,
          timestamp: new Date()
        };
        
        setMessages(prev => [...prev, aiMessage]);
        
        toast({
          title: "PDF processado!",
          description: `Texto extraído com sucesso.`,
        });
      } catch (error) {
        toast({
          variant: "destructive",
          title: "Erro ao processar PDF",
          description: "Não foi possível extrair o texto do arquivo.",
        });
      }
    } else {
      // Para outros tipos de arquivo
      const userMessage: Message = {
        id: Date.now().toString(),
        role: 'user',
        content: `Arquivo carregado: ${file.name}`,
        timestamp: new Date(),
        file: file
      };
      
      setMessages(prev => [...prev, userMessage]);
    }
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
    setUploadedFile(null);

    try {
      // Simular resposta da IA
      const response = await llamaService.generateResponse(inputValue, '');
      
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
    }
  };

  const handleNewChat = () => {
    setMessages([]);
    setInputValue('');
    setUploadedFile(null);
    setSelectedChatId(undefined);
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
                onClick={checkLlamaConnection}
              >
                <Settings className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </header>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col">
          {messages.length === 0 ? (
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
