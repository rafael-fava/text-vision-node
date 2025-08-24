// components/ChatMessage.tsx
import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { User, Copy, Download, FileText, Image as ImageIcon, Edit } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Zap, DollarSign, Brain, Sparkles } from 'lucide-react';

interface ChatMessageProps {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: Date;
  file?: File;
  isTyping?: boolean;
  selectedModel?: string;
  availableModels?: Array<{
    nome_original: string;
    nome_fantasia: string;
    descricao: string;
  }>;
}

export const ChatMessage = ({
  role,
  content,
  timestamp,
  file,
  isTyping = false,
  selectedModel,
  availableModels = []
}: ChatMessageProps) => {
  const handleCopy = () => {
    navigator.clipboard.writeText(content);
  };

  const handleDownload = () => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getFileIcon = (file: File) => {
    if (file.type.includes('pdf')) {
      return <FileText className="h-4 w-4 text-red-500" />;
    }
    if (file.type.includes('image')) {
      return <ImageIcon className="h-4 w-4 text-green-500" />;
    }
    return <FileText className="h-4 w-4 text-blue-500" />;
  };


  const currentModel = availableModels.find(model => model.nome_original === selectedModel);

  return (
    <div className={cn(
      "flex gap-3 p-4",
      role === 'user' ? "bg-transparent justify-end" : "bg-transparent justify-start"
    )}>
      {role === 'assistant' && (
        <div className="flex-shrink-0">
          <div className="w-8 h-8 rounded-full flex items-center justify-center">
            <img
              src="/cimabot.png"
              alt="CIMARobot"
              className="w-8 h-8 object-contain"
            />
          </div>
        </div>
      )}

      <div className={cn(
        "min-w-0 max-w-[85%]",
        role === 'user' ? "order-1" : "flex-1"
      )}>
        <div className="flex items-center gap-2 mb-1">
          <span className="font-medium text-xs font-deepseek">
            {role === 'assistant' ? 'CimaGPT' : 'Você'}
          </span>

          {timestamp && (
            <span className="text-xs text-muted-foreground">
              {timestamp.toLocaleTimeString('pt-BR', {
                hour: '2-digit',
                minute: '2-digit'
              })}
            </span>
          )}
        </div>

        {file && (
          <Card className="mb-2 p-2 bg-card border max-w-xs">
            <div className="flex items-center gap-2">
              {getFileIcon(file)}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate">{file.name}</p>
                <p className="text-xs text-muted-foreground">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleDownload}
                className="h-6 w-6 p-0"
              >
                <Download className="h-3 w-3" />
              </Button>
            </div>
          </Card>
        )}

        <div className="prose prose-sm max-w-none">
          {isTyping ? (
            <div className="flex items-center gap-1 text-muted-foreground text-xs">
              <span>Digitando</span>
              <div className="flex gap-0.5">
                <div className="w-1 h-1 bg-current rounded-full animate-pulse"></div>
                <div className="w-1 h-1 bg-current rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-1 h-1 bg-current rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
              </div>
            </div>
          ) : (
            <div className={cn(
              "whitespace-pre-wrap text-pretty rounded-md p-2",
              role === 'user'
                ? "bg-azulclaro text-foreground max-w-fit ml-auto"
                : "bg-transparent"
            )}>
              {content}
            </div>
          )}
        </div>

        {content && !isTyping && (
          <div className="flex items-center gap-1 mt-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCopy}
              className="h-5 w-5 p-0 rounded hover:bg-muted/50"
              title="Copiar"
            >
              <Copy className="h-3 w-3" />
            </Button>
          </div>
        )}
      </div>

      {role === 'user' && (
        <div className="flex-shrink-0 order-2">
          <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
            <User className="h-4 w-4 text-secondary-foreground" />
          </div>
        </div>
      )}
    </div>
  );
};