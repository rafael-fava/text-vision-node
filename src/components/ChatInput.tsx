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
    hasMessages = false, // Valor padrão como false
    centerMode = false,
    onFocusChange,
  }, ref) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const [hasInput, setHasInput] = useState(false);

    useImperativeHandle(ref, () => ({
      resetHeight: () => {
        if (textareaRef.current) {
          textareaRef.current.style.height = 'auto';
          textareaRef.current.style.height = centerMode ? '64px' : '48px';
        }
      }
    }));

    const [showScroll, setShowScroll] = useState(false);

    const checkScrollNeeded = () => {
      if (textareaRef.current) {
        const needsScroll = textareaRef.current.scrollHeight > textareaRef.current.clientHeight;
        setShowScroll(needsScroll);
      }
    };

    useEffect(() => {
      checkScrollNeeded();
      const timeoutId = setTimeout(checkScrollNeeded, 100);
      return () => clearTimeout(timeoutId);
    }, [value]);

    const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const inputValue = e.target.value;
      onChange(inputValue);
      setHasInput(inputValue.trim().length > 0);

      const textarea = e.target;
      textarea.style.height = 'auto';
      textarea.style.height = Math.min(textarea.scrollHeight, centerMode ? 150 : 128) + 'px';

      setTimeout(() => checkScrollNeeded(), 0);
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (value.trim() && !isLoading && hasInput) {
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
                placeholder="Digite sua mensagem..."
                className={cn(
                  "resize-none border-0 focus-visible:ring-0 bg-transparent px-3 overflow-y-auto w-full rounded-xl font-inter",
                  centerMode ? "min-h-[64px] max-h-40 py-4 text-base" : "min-h-[48px] max-h-32 py-3",
                  showScroll ? "pr-6" : "pr-3"
                )}
                rows={1}
                style={{
                  scrollbarWidth: 'thin',
                  scrollbarColor: 'rgba(0, 0, 0, 0.2) transparent'
                }}
              />

              {showScroll && (
                <div className="absolute right-2 bottom-2 text-xs text-muted-foreground opacity-70 font-inter">
                  ↕
                </div>
              )}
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
                  onClick={() => {
                    if (hasInput && !isLoading) {
                      onSend();
                      setHasInput(false);
                    }
                  }}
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