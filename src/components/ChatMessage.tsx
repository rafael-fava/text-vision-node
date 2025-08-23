// components/ChatMessage.tsx
import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { User, Copy, Download, FileText, Zap, Rocket, Image as ImageIcon, Edit } from 'lucide-react';
import { cn } from '@/lib/utils';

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
      "flex gap-4 p-6 font-inter", // Adicione font-inter aqui
      role === 'user' ? "bg-transparent justify-end" : "bg-transparent justify-start"
    )}>
      {role === 'assistant' && (
        <div className="flex-shrink-0">
          <div className="w-8 h-8 rounded-full flex items-center justify-center">
            <img
              src="/cimabot.png"
              alt="CIMARobot"
              className="w-6 h-6 object-contain"
            />
          </div>
        </div>
      )}

      <div className={cn(
        "min-w-0 max-w-[80%]",
        role === 'user' ? "order-1" : "flex-1"
      )}>
        <div className="flex items-center gap-2 mb-2 font-inter"> {/* Adicione font-inter aqui */}
          <span className="font-medium text-sm">
            {role === 'assistant' ? 'CIMARobot' : 'Você'}
          </span>
          {currentModel && role === 'assistant' && (
            <Badge variant="outline" className="h-5 text-xs px-1.5 font-inter"> {/* Adicione font-inter aqui */}
              <div className="flex items-center gap-1">
                {currentModel.nome_original.includes('mini') ? (
                  <Zap className="h-3 w-3 text-yellow-500" />
                ) : (
                  <Rocket className="h-3 w-3 text-purple-500" />
                )}
                <span>{currentModel.nome_fantasia}</span>
              </div>
            </Badge>
          )}
          {timestamp && (
            <span className="text-xs text-muted-foreground font-inter"> {/* Adicione font-inter aqui */}
              {timestamp.toLocaleTimeString('pt-BR', {
                hour: '2-digit',
                minute: '2-digit'
              })}
            </span>
          )}
        </div>

        {file && (
          <Card className="mb-3 p-3 bg-card border-input max-w-sm font-inter"> {/* Adicione font-inter aqui */}
            <div className="flex items-center gap-2">
              {getFileIcon(file)}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{file.name}</p>
                <p className="text-xs text-muted-foreground">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleDownload}
                className="h-8 w-8 p-0 font-inter" // Adicione font-inter aqui
              >
                <Download className="h-3 w-3" />
              </Button>
            </div>
          </Card>
        )}

        <div className="prose prose-sm max-w-none font-inter"> {/* Adicione font-inter aqui */}
          {isTyping ? (
            <div className="flex items-center gap-1 text-muted-foreground">
              <span>Digitando</span>
              <div className="flex gap-1">
                <div className="w-1 h-1 bg-current rounded-full animate-pulse"></div>
                <div className="w-1 h-1 bg-current rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-1 h-1 bg-current rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
              </div>
            </div>
          ) : (
            <div className={cn(
              "whitespace-pre-wrap text-sm rounded-lg p-3 font-inter", // Adicione font-inter aqui
              role === 'user'
                ? "bg-blue-100 text-gray-900 max-w-fit ml-auto"
                : "bg-transparent"
            )}>
              {content}
            </div>
          )}
        </div>

        {content && !isTyping && (
          <div className="flex items-center gap-1 mt-2 font-inter"> {/* Adicione font-inter aqui */}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCopy}
              className="h-6 w-6 p-0 rounded-md hover:bg-muted/50 text-muted-foreground hover:text-foreground font-inter" // Adicione font-inter aqui
              title="Copiar"
            >
              <Copy className="h-3 w-3" />
            </Button>
            {role === 'user' && (
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 rounded-md hover:bg-muted/50 text-muted-foreground hover:text-foreground font-inter" // Adicione font-inter aqui
                title="Editar"
              >
                <Edit className="h-3 w-3" />
              </Button>
            )}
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