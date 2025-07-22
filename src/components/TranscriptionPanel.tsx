import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Copy, Download, Sparkles, FileText, Bot } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface TranscriptionPanelProps {
  extractedText: string;
  transcription: string;
  isTranscribing: boolean;
  onTranscribe: () => void;
  onPromptChange: (prompt: string) => void;
  customPrompt: string;
}

export const TranscriptionPanel = ({ 
  extractedText, 
  transcription, 
  isTranscribing, 
  onTranscribe,
  onPromptChange,
  customPrompt
}: TranscriptionPanelProps) => {
  const { toast } = useToast();
  const [progress, setProgress] = useState(0);

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copiado!",
        description: `${type} copiado para a área de transferência.`,
        duration: 2000,
      });
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Não foi possível copiar o texto.",
        duration: 3000,
      });
    }
  };

  const downloadText = (text: string, filename: string) => {
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Simular progresso durante transcrição
  React.useEffect(() => {
    if (isTranscribing) {
      setProgress(0);
      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 95) return prev;
          return prev + Math.random() * 15;
        });
      }, 500);
      return () => clearInterval(interval);
    } else {
      setProgress(0);
    }
  }, [isTranscribing]);

  const predefinedPrompts = [
    "Resuma o texto de forma clara e concisa",
    "Extraia os pontos principais do documento",
    "Traduza o texto para português brasileiro",
    "Corrija erros de português e melhore a redação",
    "Crie um resumo executivo do conteúdo"
  ];

  return (
    <div className="space-y-6">
      <Tabs defaultValue="extracted" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="extracted" className="gap-2">
            <FileText className="h-4 w-4" />
            Texto Extraído
          </TabsTrigger>
          <TabsTrigger value="transcription" className="gap-2">
            <Bot className="h-4 w-4" />
            Transcrição IA
          </TabsTrigger>
        </TabsList>

        <TabsContent value="extracted" className="space-y-4">
          <Card className="p-4 bg-gradient-card shadow-card">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                <span className="font-medium">Texto Original</span>
                {extractedText && (
                  <Badge variant="secondary">
                    {extractedText.split(/\s+/).length} palavras
                  </Badge>
                )}
              </div>
              {extractedText && (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => copyToClipboard(extractedText, "Texto extraído")}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => downloadText(extractedText, "texto-extraido.txt")}
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
            <ScrollArea className="h-96">
              {extractedText ? (
                <div className="text-sm leading-relaxed whitespace-pre-wrap bg-muted/30 p-4 rounded-md">
                  {extractedText}
                </div>
              ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground">
                  O texto extraído aparecerá aqui
                </div>
              )}
            </ScrollArea>
          </Card>
        </TabsContent>

        <TabsContent value="transcription" className="space-y-4">
          <Card className="p-4 bg-gradient-card shadow-card">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                <span className="font-medium">Prompt para Llama 3</span>
              </div>
              
              <div className="space-y-2">
                <Textarea
                  placeholder="Digite seu prompt personalizado para o Llama 3..."
                  value={customPrompt}
                  onChange={(e) => onPromptChange(e.target.value)}
                  rows={3}
                  className="resize-none"
                />
                <div className="flex flex-wrap gap-2">
                  {predefinedPrompts.map((prompt, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      size="sm"
                      onClick={() => onPromptChange(prompt)}
                      className="text-xs h-7"
                    >
                      {prompt}
                    </Button>
                  ))}
                </div>
              </div>

              <Button
                onClick={onTranscribe}
                disabled={!extractedText || isTranscribing || !customPrompt.trim()}
                className="w-full bg-gradient-primary hover:opacity-90 transition-opacity"
              >
                <Bot className="h-4 w-4 mr-2" />
                {isTranscribing ? 'Processando...' : 'Transcrever com Llama 3'}
              </Button>

              {isTranscribing && (
                <div className="space-y-2">
                  <Progress value={progress} className="w-full" />
                  <p className="text-sm text-muted-foreground text-center">
                    Processando com Llama 3... {Math.round(progress)}%
                  </p>
                </div>
              )}
            </div>
          </Card>

          <Card className="p-4 bg-gradient-card shadow-card">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Bot className="h-5 w-5 text-primary" />
                <span className="font-medium">Resultado da IA</span>
                {transcription && (
                  <Badge variant="secondary">
                    {transcription.split(/\s+/).length} palavras
                  </Badge>
                )}
              </div>
              {transcription && (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => copyToClipboard(transcription, "Transcrição")}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => downloadText(transcription, "transcricao-llama3.txt")}
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
            <ScrollArea className="h-96">
              {transcription ? (
                <div className="text-sm leading-relaxed whitespace-pre-wrap bg-primary/5 border border-primary/20 p-4 rounded-md">
                  {transcription}
                </div>
              ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground">
                  {isTranscribing ? 'Processando...' : 'A transcrição aparecerá aqui'}
                </div>
              )}
            </ScrollArea>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};