// components/ChatInput.tsx
import React, { forwardRef, useImperativeHandle, useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import {
  Send,
  FileText,
  Image as ImageIcon,
  Paperclip,
  Mic,
  X,
  Brain,
  Search,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface ModelInfo {
  nome_original: string;
  nome_fantasia: string;
  descricao: string;
}

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onFileUpload: (file: File) => void;
  isLoading?: boolean;
  uploadedFile?: File | null;
  onRemoveFile?: () => void;
  selectedModel?: string;
  availableModels?: ModelInfo[];
  onModelChange?: (modelId: string) => void;
}

export interface ChatInputHandle {
  resetHeight: () => void;
}

export const ChatInput = forwardRef<ChatInputHandle, ChatInputProps>(
  ({
    value,
    onChange,
    onSend,
    onFileUpload,
    isLoading = false,
    uploadedFile,
    onRemoveFile,
    selectedModel,
    availableModels = [],
    onModelChange = () => { },
  }, ref) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const [hasInput, setHasInput] = useState(false);

    // Expõe a função resetHeight para o componente pai
    useImperativeHandle(ref, () => ({
      resetHeight: () => {
        if (textareaRef.current) {
          textareaRef.current.style.height = 'auto';
          textareaRef.current.style.height = '48px'; // Altura inicial
        }
      }
    }));

    const handleKeyPress = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (value.trim() && !isLoading && hasInput) {
          onSend();
        }
      }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const inputValue = e.target.value;
      onChange(inputValue);
      setHasInput(inputValue.trim().length > 0);

      const textarea = e.target;
      textarea.style.height = 'auto';
      textarea.style.height = Math.min(textarea.scrollHeight, 128) + 'px';
    };

    const handleFileSelect = (accept: string) => {
      if (fileInputRef.current) {
        fileInputRef.current.accept = accept;
        fileInputRef.current.click();
      }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        onFileUpload(file);
      }
      e.target.value = '';
    };

    const getFileIcon = (file: File) => {
      if (file.type.includes('pdf')) {
        return <FileText className="h-4 w-4 text-red-500" />;
      }
      if (file.type.includes('image')) {
        return <ImageIcon className="h-4 w-4 text-green-500" />;
      }
      return <Paperclip className="h-4 w-4 text-blue-500" />;
    };

    return (
      <div className="relative">
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={handleFileChange}
        />

        <Card className="mx-auto max-w-4xl bg-card border-input shadow-sm border border-border/50">
          <div className="px-4 py-2 text-xs text-muted-foreground">
            Mensagem CimaRobot
          </div>
          {uploadedFile && (
            <div className="p-3 border-b border-input">
              <div className="flex items-center gap-2 text-sm">
                {getFileIcon(uploadedFile)}
                <span className="flex-1 truncate">{uploadedFile.name}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onRemoveFile}
                  className="h-6 w-6 p-0 hover:bg-destructive hover:text-destructive-foreground"
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            </div>
          )}

          <div className="flex gap-3 p-3">
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="sm"
                className="h-8 px-2 rounded-md hover:bg-muted/50 text-muted-foreground hover:text-foreground"
                title="DeepThink"
              >
                <Brain className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 px-2 rounded-md hover:bg-muted/50 text-muted-foreground hover:text-foreground"
                title="Search"
              >
                <Search className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex-1 relative">
              <Textarea
                ref={textareaRef}
                value={value}
                onChange={handleInputChange}
                onKeyDown={handleKeyPress}
                placeholder="Digite sua mensagem..."
                className="min-h-[48px] max-h-32 resize-none border-0 focus-visible:ring-0 bg-transparent px-3 py-3 overflow-hidden"
                rows={1}
              />
            </div>

            <div className="flex items-end gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleFileSelect('.pdf')}
                className="h-8 w-8 p-0 rounded-md hover:bg-muted/50 text-muted-foreground hover:text-foreground"
                title="Anexar PDF"
              >
                <FileText className="h-4 w-4" />
              </Button>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleFileSelect('image/*')}
                className="h-8 w-8 p-0 rounded-md hover:bg-muted/50 text-muted-foreground hover:text-foreground"
                title="Anexar Imagem"
              >
                <ImageIcon className="h-4 w-4" />
              </Button>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleFileSelect('*/*')}
                className="h-8 w-8 p-0 rounded-md hover:bg-muted/50 text-muted-foreground hover:text-foreground"
                title="Anexar Arquivo"
              >
                <Paperclip className="h-4 w-4" />
              </Button>

              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 rounded-md hover:bg-muted/50 text-muted-foreground hover:text-foreground"
                title="Gravar áudio"
              >
                <Mic className="h-4 w-4" />
              </Button>

              <Button
                onClick={() => {
                  if (hasInput && !isLoading) {
                    onSend();
                    setHasInput(false);
                  }
                }}
                disabled={!hasInput || isLoading}
                size="sm"
                className={cn(
                  "h-8 w-8 p-0 rounded-md transition-colors duration-200",
                  !hasInput || isLoading
                    ? "opacity-50 cursor-not-allowed bg-muted hover:bg-muted text-muted-foreground"
                    : "bg-foreground hover:bg-foreground/90 text-background"
                )}
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </Card>
      </div>
    );
  }
);

ChatInput.displayName = 'ChatInput';