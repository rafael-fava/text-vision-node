// components/ChatInput.tsx
import React, { forwardRef, useImperativeHandle, useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import './ChatInput.css';

import {
  Send,
  Plus,
  FileText,
  Image as ImageIcon,
  Paperclip,
  Mic,
  X,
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
  isFileLoading?: boolean;
  isLoading?: boolean;
  uploadedFile?: File | null;
  onRemoveFile?: () => void;
  selectedModel?: string;
  availableModels?: ModelInfo[];
  onModelChange?: (modelId: string) => void;
  centerMode?: boolean;
  onFocusChange?: (focused: boolean) => void;
  onNewChat?: () => void;
  hasMessages?: boolean;
}

export interface ChatInputHandle {
  resetHeight: () => void;
  focus: () => void;
}

export const ChatInput = forwardRef<ChatInputHandle, ChatInputProps>(
  ({
    value,
    onChange,
    onSend,
    onFileUpload,
    isLoading = false,
    isFileLoading,
    uploadedFile,
    onRemoveFile,
    onNewChat,
    hasMessages = false,
    centerMode = false,
    onFocusChange,
  }, ref) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const [isComposing, setIsComposing] = useState(false);
    const [baseHeight, setBaseHeight] = useState(centerMode ? 56 : 40);

    const hasInput = value.trim().length > 0;

    useImperativeHandle(ref, () => ({
      resetHeight: () => {
        if (textareaRef.current) {
          textareaRef.current.style.height = 'auto';
          textareaRef.current.style.height = `${baseHeight}px`;
        }
      },
      focus: () => {
        textareaRef.current?.focus();
      }
    }));

    // Definir altura base baseada no modo
    useEffect(() => {
      setBaseHeight(centerMode ? 56 : 40);
      adjustTextareaHeight();
    }, [centerMode]);

    // Função para ajustar a altura automaticamente
    const adjustTextareaHeight = () => {
      if (textareaRef.current) {
        // Reset height to auto to get the correct scrollHeight
        textareaRef.current.style.height = 'auto';

        // Calculate the new height based on content
        const maxHeight = 120; // Altura máxima consistente para ambos os modos
        const newHeight = Math.min(textareaRef.current.scrollHeight, maxHeight);

        // Garantir que a altura nunca seja menor que a base
        const finalHeight = Math.max(newHeight, baseHeight);

        // Apply the new height
        textareaRef.current.style.height = `${finalHeight}px`;
      }
    };

    // Ajustar altura quando o valor mudar
    useEffect(() => {
      adjustTextareaHeight();
    }, [value, baseHeight]);

    const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const inputValue = e.target.value;
      onChange(inputValue);
    };

    const handleCompositionStart = () => {
      setIsComposing(true);
    };

    const handleCompositionEnd = () => {
      setIsComposing(false);
      adjustTextareaHeight();
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey && !isComposing) {
        e.preventDefault();
        if (hasInput && !isLoading) {
          onSend();
        }
      }
    };

    const handleFocus = () => {
      if (onFocusChange) onFocusChange(true);
    };

    const handleBlur = () => {
      if (onFocusChange) onFocusChange(false);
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

    const handleSend = () => {
      if (hasInput && !isLoading) {
        onSend();
      }
    };

    return (
      <div className={cn(
        "relative w-full font-deepseek",
        centerMode ? "max-w-4xl mx-auto" : ""
      )}>
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={handleFileChange}
        />

        <Card className={cn(
          "bg-[#f3f2f2] border-[#e0e0e0] shadow-2xl border border-border/10",
          centerMode ? "rounded-3xl " : "mb-5 rounded-3xl"
        )}>

          {uploadedFile && (
            <div className="p-3 border-b border-[#e0e0e0]">
              <div className="flex items-center gap-2 text-sm font-inter">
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

          <div className={cn("flex flex-col", centerMode ? "p-3" : "p-3")}>
            <div className="relative w-full mb-3">
              <Textarea
                ref={textareaRef}
                value={value}
                onChange={handleInputChange}
                onKeyDown={handleKeyPress}
                onFocus={handleFocus}
                onBlur={handleBlur}
                onCompositionStart={handleCompositionStart}
                onCompositionEnd={handleCompositionEnd}
                placeholder="Digite sua mensagem..."
                className={cn(
                  "resize-none border-0 focus-visible:ring-0 bg-transparent px-3 w-full rounded-xl font-inter transition-all duration-200 ease-in-out",
                  centerMode ? "py-4 text-base" : "py-3",
                  "overflow-y-auto scrollbar-thin scrollbar-thumb-rounded-full scrollbar-thumb-gray-300 scrollbar-track-transparent"
                )}
                rows={1}
                style={{
                  minHeight: `${baseHeight}px`,
                  maxHeight: '120px'
                }}
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {hasMessages && onNewChat && (
                  <Button
                    onClick={onNewChat}
                    variant="ghost"
                    size="sm"
                    className="flex items-center gap-2 h-9 px-4 rounded-full bg-azulcimatec text-white border hover:bg-[#164194] hover:text-white font-deepseek-small"
                    disabled={isLoading}
                    title="Novo Chat"
                  >
                    <Plus className="h-4 w-4" />
                    {isLoading ? "Criando..." : "Novo chat"}
                  </Button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={isLoading || isFileLoading}
                  onClick={() => handleFileSelect('.pdf')}
                  className="h-8 w-8 p-0 rounded-md hover:bg-[#e8e8e8] text-[#666666] hover:text-foreground font-inter"
                  title="Anexar PDF"
                >
                  <FileText className="h-4 w-4" />
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  disabled={isLoading || isFileLoading}
                  onClick={() => handleFileSelect('image/*')}
                  className="h-8 w-8 p-0 rounded-md hover:bg-[#e8e8e8] text-[#666666] hover:text-foreground font-inter"
                  title="Anexar Imagem"
                >
                  <ImageIcon className="h-4 w-4" />
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  disabled={isLoading || isFileLoading}
                  onClick={() => handleFileSelect('*/*')}
                  className="h-8 w-8 p-0 rounded-md hover:bg-[#e8e8e8] text-[#666666] hover:text-foreground font-inter"
                  title="Anexar Arquivo"
                >
                  <Paperclip className="h-4 w-4" />
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  disabled={isLoading || isFileLoading}
                  className="h-8 w-8 p-0 rounded-md hover:bg-[#e8e8e8] text-[#666666] hover:text-foreground font-inter"
                  title="Gravar áudio"
                >
                  <Mic className="h-4 w-4" />
                </Button>

                <Button
                  onClick={handleSend}
                  disabled={!hasInput || isLoading}
                  size="sm"
                  className={cn(
                    "h-8 w-8 p-0 rounded-xl transition-colors duration-200 font-inter",
                    !hasInput || isLoading
                      ? "opacity-50 cursor-not-allowed bg-[#e8e8e8] hover:bg-[#e8e8e8] text-[#999999]"
                      : "bg-[#40414f] hover:bg-[#2d2e3a] text-white"
                  )}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </div>
    );
  }
);