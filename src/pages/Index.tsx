import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChatInput } from '@/components/ChatInput';
import { ChatMessage } from '@/components/ChatMessage';
import { PDFService } from '@/services/pdfService';
import { llamaService } from '@/services/llamaService';
import { fileService } from '@/services/fileService';
import { useToast } from '@/hooks/use-toast';
import { Sparkles, Settings } from 'lucide-react';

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
      // Se há arquivo anexado, processar e definir contexto
      if (uploadedFile) {
        // Verificar se o arquivo é suportado
        if (!fileService.isSupportedFile(uploadedFile)) {
          toast({
            variant: "destructive",
            title: "Arquivo não suportado",
            description: "Este tipo de arquivo não é suportado. Use PDFs, imagens, documentos Word ou planilhas Excel.",
          });
          return;
        }

        const fileInfo = fileService.detectFileType(uploadedFile);

        // Para PDFs, tentar extrair texto
        if (fileInfo.category === 'pdf') {
          try {
            const extractedText = await pdfService.extractText(uploadedFile);
            const formattedText = pdfService.formatText(extractedText);

            // Combinar contexto do arquivo com texto extraído
            const fileContext = fileService.generateFileContext(uploadedFile);
            const fullContext = `${fileContext}\n\n**TEXTO EXTRAÍDO:**\n${formattedText}`;

            llamaService.setDocumentContext(fullContext);
          } catch (pdfError) {
            const fileContext = fileService.generateFileContext(uploadedFile);
            const errorContext = `${fileContext}\n\n**ERRO:** Não foi possível extrair texto do PDF.`;
            llamaService.setDocumentContext(errorContext);
          }
        } else {
          // Para outros tipos de arquivo, usar contexto gerado
          const fileContext = fileService.generateFileContext(uploadedFile);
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
            <div className="flex items-center gap-4">
              {/* Logo */}
              <div className="flex items-center gap-3">
                <div className="logo-container w-10 h-10 rounded-lg bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20">
                  <img
                    src="/logo1.png"
                    alt="JurisBahIA"
                    className="logo-image w-8 h-8"
                  />
                </div>
                <div className="flex flex-col items-start">
                  <img
                    src="/logo2.png"
                    alt="JurisBahIA"

                    className="logo-text-image h-4 mb-1"
                  />
                  <Badge variant={llamaConnected ? "default" : "secondary"} className="text-xs w-fit">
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
                className="hover:bg-primary/10 transition-colors"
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
                  <div className="logo-container w-20 h-20 rounded-full bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 shadow-lg">
                    <img
                      src="/logo1.png"
                      alt="JurisBahIA"
                      className="logo-image w-16 h-16"
                    />
                  </div>
                </div>
                <div className="flex flex-col items-center gap-4 mb-6">
                  <img
                    src="/logo2.png"
                    alt="JurisBahIA"
                    className="logo-text-image h-12"
                  />

                </div>
                <p className="text-lg text-muted-foreground mb-8">
                  Olá! Sou seu assistente de IA especializado em questões jurídicas. Envie PDFs, documentos Word, planilhas Excel ou outros arquivos de texto e eu analisarei o conteúdo para lhe orientar com precisão.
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
