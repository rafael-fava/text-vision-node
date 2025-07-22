import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileUpload } from '@/components/FileUpload';
import { TranscriptionPanel } from '@/components/TranscriptionPanel';
import { PDFService } from '@/services/pdfService';
import { llamaService } from '@/services/llamaService';
import { useToast } from '@/hooks/use-toast';
import { Sparkles, FileText, Bot, Zap } from 'lucide-react';

const Index = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [extractedText, setExtractedText] = useState('');
  const [transcription, setTranscription] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [customPrompt, setCustomPrompt] = useState('');
  const [llamaConnected, setLlamaConnected] = useState(false);
  
  const { toast } = useToast();
  const pdfService = new PDFService();

  React.useEffect(() => {
    checkLlamaConnection();
  }, []);

  const checkLlamaConnection = async () => {
    const connected = await llamaService.checkConnection();
    setLlamaConnected(connected);
  };

  const handleFileSelect = async (file: File) => {
    if (!pdfService.validatePDF(file)) {
      toast({
        variant: "destructive",
        title: "Arquivo inválido",
        description: "Por favor, selecione um arquivo PDF válido.",
      });
      return;
    }

    setSelectedFile(file);
    setIsProcessing(true);
    setExtractedText('');
    setTranscription('');

    try {
      const text = await pdfService.extractText(file);
      const formattedText = pdfService.formatText(text);
      setExtractedText(formattedText);
      
      toast({
        title: "PDF processado!",
        description: `Extraído com sucesso. ${formattedText.split(/\s+/).length} palavras encontradas.`,
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro ao processar PDF",
        description: "Não foi possível extrair o texto do arquivo.",
      });
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    setExtractedText('');
    setTranscription('');
    setCustomPrompt('');
  };

  const handleTranscribe = async () => {
    if (!extractedText || !customPrompt.trim()) return;

    setIsTranscribing(true);
    setTranscription('');

    try {
      const result = await llamaService.generateResponse(customPrompt, extractedText);
      setTranscription(result);
      
      toast({
        title: "Transcrição concluída!",
        description: "O Llama 3 processou o texto com sucesso.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro na transcrição",
        description: "Não foi possível processar o texto com o Llama 3.",
      });
      console.error(error);
    } finally {
      setIsTranscribing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 rounded-full bg-gradient-primary shadow-glow">
              <Sparkles className="h-8 w-8 text-primary-foreground" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              PDF Transcriptor AI
            </h1>
          </div>
          <p className="text-xl text-muted-foreground mb-6">
            Extraia e processe textos de PDF usando Llama 3 local
          </p>
          
          {/* Status do Llama */}
          <div className="flex items-center justify-center gap-2">
            <Badge variant={llamaConnected ? "default" : "secondary"} className="gap-1">
              <Bot className="h-3 w-3" />
              Llama 3: {llamaConnected ? 'Conectado' : 'Simulação'}
            </Badge>
            <Button
              variant="ghost"
              size="sm"
              onClick={checkLlamaConnection}
              className="h-6 text-xs"
            >
              <Zap className="h-3 w-3" />
            </Button>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Coluna Esquerda - Upload e Configuração */}
          <div className="space-y-6">
            <Card className="p-6 bg-gradient-card shadow-card">
              <div className="flex items-center gap-2 mb-4">
                <FileText className="h-5 w-5 text-primary" />
                <h2 className="text-lg font-semibold">1. Selecionar PDF</h2>
              </div>
              <FileUpload
                onFileSelect={handleFileSelect}
                selectedFile={selectedFile}
                onClearFile={handleClearFile}
                isProcessing={isProcessing}
              />
              {isProcessing && (
                <div className="mt-4 text-center">
                  <div className="inline-flex items-center gap-2 text-primary">
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-primary border-t-transparent"></div>
                    <span className="text-sm">Extraindo texto...</span>
                  </div>
                </div>
              )}
            </Card>

            {extractedText && (
              <Card className="p-6 bg-gradient-card shadow-card">
                <div className="flex items-center gap-2 mb-4">
                  <Bot className="h-5 w-5 text-primary" />
                  <h2 className="text-lg font-semibold">2. Configurar IA</h2>
                </div>
                <div className="space-y-3">
                  <div className="text-sm text-muted-foreground">
                    Configure como o Llama 3 deve processar o texto extraído
                  </div>
                  {!llamaConnected && (
                    <div className="p-3 bg-warning/10 border border-warning/20 rounded-lg">
                      <p className="text-sm text-warning-foreground">
                        ⚠️ Llama 3 não conectado - usando simulação para demonstração
                      </p>
                    </div>
                  )}
                </div>
              </Card>
            )}
          </div>

          {/* Coluna Direita - Resultados */}
          <div className="space-y-6">
            {extractedText && (
              <TranscriptionPanel
                extractedText={extractedText}
                transcription={transcription}
                isTranscribing={isTranscribing}
                onTranscribe={handleTranscribe}
                onPromptChange={setCustomPrompt}
                customPrompt={customPrompt}
              />
            )}
          </div>
        </div>

        {/* Instruções de instalação */}
        {!llamaConnected && (
          <Card className="mt-8 p-6 bg-gradient-card shadow-card border-primary/20">
            <div className="text-center space-y-4">
              <div className="flex items-center justify-center gap-2">
                <Bot className="h-5 w-5 text-primary" />
                <h3 className="font-semibold">Como conectar o Llama 3 local</h3>
              </div>
              <div className="text-sm text-muted-foreground space-y-2">
                <p>1. Instale o Ollama: <code className="bg-muted px-1 rounded">curl https://ollama.ai/install.sh | sh</code></p>
                <p>2. Baixe o modelo: <code className="bg-muted px-1 rounded">ollama pull llama3</code></p>
                <p>3. Inicie o servidor: <code className="bg-muted px-1 rounded">ollama serve</code></p>
                <p className="text-xs text-primary">O app conectará automaticamente quando o Llama 3 estiver disponível!</p>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Index;
