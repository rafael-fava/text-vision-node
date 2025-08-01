import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChatInput } from '@/components/ChatInput';
import { ChatMessage } from '@/components/ChatMessage';
import { PDFService } from '@/services/pdfService';
import { llamaService } from '@/services/llamaService';
import { useToast } from '@/hooks/use-toast';
import { Bot, Sparkles, Settings } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  file?: File;
}

const Index = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [llamaConnected, setLlamaConnected] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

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
      // Se há arquivo anexado, extrair contexto e definir no serviço
      if (uploadedFile) {
        if (uploadedFile.type === 'application/pdf') {
          try {
            const extractedText = await pdfService.extractText(uploadedFile);
            const formattedText = pdfService.formatText(extractedText);

            // Definir o contexto do documento no serviço
            llamaService.setDocumentContext(formattedText);
          } catch (pdfError) {
            const errorContext = `[ERRO AO PROCESSAR PDF: ${uploadedFile.name}]`;
            llamaService.setDocumentContext(errorContext);
          }
        } else if (uploadedFile.type.startsWith('image/')) {
          // Para imagens, adicionar informações básicas
          const imageContext = `[IMAGEM ANEXADA: ${uploadedFile.name}, tipo: ${uploadedFile.type}, tamanho: ${(uploadedFile.size / 1024).toFixed(1)}KB]
          
Nota: Para análise completa de imagens, seria necessário OCR ou modelo de visão computacional.`;
          llamaService.setDocumentContext(imageContext);
        } else {
          const fileContext = `[ARQUIVO ANEXADO: ${uploadedFile.name}, tipo: ${uploadedFile.type}, tamanho: ${(uploadedFile.size / 1024).toFixed(1)}KB]`;
          llamaService.setDocumentContext(fileContext);
        }
      }

      const response = await llamaService.generateResponse(inputValue);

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
    // Limpar o contexto da conversa no serviço
    llamaService.clearConversation();
  };

  const handleRemoveFile = () => {
    setUploadedFile(null);
  };

  return (
    <div className="min-h-screen bg-gradient-subtle flex">
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="flex h-16 items-center px-6">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Bot className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h1 className="text-lg font-semibold">JurisBahIA</h1>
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
                  Olá! Sou o JurisBahIA
                </h2>
                <p className="text-lg text-muted-foreground mb-8">
                  Olá! Sou seu assistente de IA especializado em questões jurídicas. Envie PDFs, imagens ou documentos e eu analisarei o conteúdo para lhe orientar com precisão.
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
