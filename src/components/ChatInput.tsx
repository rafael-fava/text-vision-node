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
  Zap,
  Rocket
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onFileUpload: (file: File) => void;
  isLoading?: boolean;
  uploadedFile?: File | null;
  onRemoveFile?: () => void;
  aiModel?: 'light' | 'pro'; // Nova propriedade
}

export const ChatInput = ({
  value,
  onChange,
  onSend,
  onFileUpload,
  isLoading = false,
  uploadedFile,
  onRemoveFile,
  aiModel = 'light' // Valor padrão
}: ChatInputProps) => {
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (value.trim() && !isLoading) {
        onSend();
      }
    }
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
              onChange={(e) => {
                onChange(e.target.value);
                const textarea = e.target as HTMLTextAreaElement;
                textarea.style.height = 'auto';
                textarea.style.height = Math.min(textarea.scrollHeight, 128) + 'px';
              }}
              onKeyDown={handleKeyPress}
              placeholder="Digite sua mensagem..."
              className="min-h-[48px] max-h-32 resize-none border-0 focus-visible:ring-0 bg-transparent px-3 py-3 overflow-hidden"
              rows={1}
            />

            {/* Indicador do modelo na parte inferior direita do textarea */}
            <div className="absolute bottom-1 right-1">
              <Badge variant="outline" className="h-5 text-xs px-1.5">
                <div className="flex items-center gap-1">
                  {aiModel === 'light' ? (
                    <Zap className="h-3 w-3 text-yellow-500" />
                  ) : (
                    <Rocket className="h-3 w-3 text-purple-500" />
                  )}
                  <span>{aiModel === 'light' ? 'Light' : 'Pro'}</span>
                </div>
              </Badge>
            </div>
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
              onClick={onSend}
              disabled={!value.trim() || isLoading}
              size="sm"
              className="h-10 w-10 p-0 rounded-full"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};