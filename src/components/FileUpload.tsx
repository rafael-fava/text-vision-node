import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Upload, FileText, X, FileSpreadsheet } from 'lucide-react';
import { cn } from '@/lib/utils';
import { fileService } from '@/services/fileService';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  selectedFile: File | null;
  onClearFile: () => void;
  isProcessing?: boolean;
}

export const FileUpload = ({ onFileSelect, selectedFile, onClearFile, isProcessing }: FileUploadProps) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    const files = Array.from(e.dataTransfer.files);
    const supportedFile = files.find(file => fileService.isSupportedFile(file));

    if (supportedFile) {
      onFileSelect(supportedFile);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0] && fileService.isSupportedFile(files[0])) {
      onFileSelect(files[0]);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (selectedFile) {
    const fileInfo = fileService.detectFileType(selectedFile);
    const fileIcon = fileService.getFileIcon(fileInfo.category);

    const getIconComponent = () => {
      switch (fileInfo.category) {
        case 'document': return <FileText className="h-5 w-5 text-success" />;
        case 'spreadsheet': return <FileSpreadsheet className="h-5 w-5 text-success" />;
        case 'pdf': return <FileText className="h-5 w-5 text-success" />;
        default: return <FileText className="h-5 w-5 text-success" />;
      }
    };

    return (
      <Card className="p-6 bg-gradient-card border shadow-card">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-success/10">
              {getIconComponent()}
            </div>
            <div>
              <p className="font-medium text-card-foreground">{selectedFile.name}</p>
              <p className="text-sm text-muted-foreground">
                {formatFileSize(selectedFile.size)} • {fileInfo.extension.toUpperCase()}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearFile}
            disabled={isProcessing}
            className="h-8 w-8 p-0 hover:bg-destructive/10 hover:text-destructive"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card
      className={cn(
        "border-2 border-dashed border-border transition-all duration-300 cursor-pointer hover:border-primary/50 hover:shadow-soft",
        isDragOver && "border-primary bg-primary/5 shadow-glow"
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
    >
      <div className="p-8 text-center">
        <div className={cn(
          "w-12 h-12 mx-auto mb-4 rounded-full bg-gradient-primary flex items-center justify-center transition-all duration-300",
          isDragOver && "scale-110"
        )}>
          <Upload className="h-6 w-6 text-primary-foreground" />
        </div>
        <div className="space-y-2">
          <p className="text-lg font-medium text-foreground">
            {isDragOver ? 'Solte o arquivo aqui!' : 'Clique ou arraste um arquivo'}
          </p>
          <p className="text-sm text-muted-foreground">
            Suporta PDFs, documentos Word e planilhas Excel
          </p>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.rtf,.odt,.ods,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          onChange={handleFileInput}
          className="hidden"
        />
      </div>
    </Card>
  );
};