import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import {
  Plus,
  Send,
  FileText,
  Image as ImageIcon,
  Paperclip,
  Mic,
  X,
  ChevronDown
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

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

export const ChatInput = ({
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
}: ChatInputProps) => {
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [hasInput, setHasInput] = useState(false);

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

    // Ajuste automático da altura
    const textarea = e.target;
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 128) + 'px';
  };

  const handleFileSelect = (accept: string) => {
    if (fileInputRef.current) {
      fileInputRef.current.accept = accept;
      fileInputRef.current.click();
    }
    setShowAttachMenu(false);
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

      <Card className="mx-auto max-w-4xl bg-card border-input shadow-card">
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

        <div className="flex gap-2 p-4">
          <div className="relative">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAttachMenu(!showAttachMenu)}
              className={cn(
                "h-10 w-10 p-0 rounded-full hover:bg-accent",
                showAttachMenu && "bg-accent"
              )}
            >
              <Plus className="h-5 w-5" />
            </Button>

            {showAttachMenu && (
              <Card className="absolute bottom-full mb-2 left-0 p-2 min-w-48 shadow-lg">
                <div className="space-y-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleFileSelect('.pdf')}
                    className="w-full justify-start gap-2"
                  >
                    <FileText className="h-4 w-4 text-red-500" />
                    Anexar PDF
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleFileSelect('*/*')}
                    className="w-full justify-start gap-2"
                  >
                    <Paperclip className="h-4 w-4 text-blue-500" />
                    Outros Arquivos
                  </Button>
                </div>
              </Card>
            )}
          </div>

          <div className="flex-1 relative">
            <Textarea
              value={value}
              onChange={handleInputChange}
              onKeyDown={handleKeyPress}
              placeholder="Digite sua mensagem..."
              className="min-h-[48px] max-h-32 resize-none border-0 focus-visible:ring-0 bg-transparent px-3 py-3 overflow-hidden"
              rows={1}
            />

            {/* Seletor de modelo na parte inferior direita do textarea */}
            {/* {availableModels.length > 0 && (
              <div className="absolute bottom-1 right-1">
                <Select
                  value={selectedModel}
                  onValueChange={onModelChange}
                >
                  <SelectTrigger className="h-6 pl-2 pr-7 text-xs w-auto rounded-full hover:bg-primary/90">
                    <div className="flex items-center gap-1 relative pr-4">
                      <span className="truncate">
                        {availableModels.find(m => m.nome_original === selectedModel)?.nome_fantasia || 'Modelo'}
                      </span>
                      <ChevronDown className="h-3 w-3 opacity-50" />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    {availableModels.map(model => (
                      <SelectItem
                        key={model.nome_original}
                        value={model.nome_original}
                        className="text-sm"
                      >
                        <div className="flex flex-col">
                          <span>{model.nome_fantasia}</span>
                          <span className="text-xs text-muted-foreground">
                            {model.descricao}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )} */}
          </div>

          <div className="flex items-end gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="h-10 w-10 p-0 rounded-full hover:bg-accent"
            >
              <Mic className="h-5 w-5" />
            </Button>

            <Button
              onClick={() => {
                if (hasInput && !isLoading) {
                  onSend();
                  setHasInput(false); // Desabilita o botão após o envio
                }
              }}
              disabled={!hasInput || isLoading}
              size="sm"
              className={cn(
                "h-10 w-10 p-0 rounded-full transition-colors duration-200",
                !hasInput || isLoading
                  ? "opacity-50 cursor-not-allowed bg-muted hover:bg-muted text-muted-foreground"
                  : "bg-accent hover:bg-[hsl(var(--primary-dark-blue))] text-accent-foreground" // Usando sua variável --primary-dark-blue
              )}
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};