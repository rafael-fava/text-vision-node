import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { PDFService } from '@/services/pdfService';
import { llamaService } from '@/services/llamaService';

export const TestComponent = () => {
  const [file, setFile] = useState<File | null>(null);
  const [extractedText, setExtractedText] = useState('');
  const [llamaResponse, setLlamaResponse] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (message: string) => {
    setLogs(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      addLog(`Arquivo selecionado: ${selectedFile.name} (${selectedFile.size} bytes)`);
    }
  };

  const testPDFExtraction = async () => {
    if (!file) return;

    setIsProcessing(true);
    addLog('Iniciando teste de extração de PDF...');

    try {
      const pdfService = new PDFService();
      const text = await pdfService.extractText(file);
      setExtractedText(text);
      addLog(`Extração concluída: ${text.length} caracteres`);
    } catch (error) {
      addLog(`Erro na extração: ${error}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const testLlamaConnection = async () => {
    setIsProcessing(true);
    addLog('Testando conexão com Llama...');

    try {
      const connected = await llamaService.checkConnection();
      addLog(`Conexão Llama: ${connected ? 'OK' : 'FALHOU'}`);
    } catch (error) {
      addLog(`Erro na conexão: ${error}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const testLlamaResponse = async () => {
    if (!extractedText) {
      addLog('Nenhum texto extraído para testar');
      return;
    }

    setIsProcessing(true);
    addLog('Testando resposta do Llama...');

    try {
      const response = await llamaService.generateResponse('Resuma este texto', extractedText);
      setLlamaResponse(response);
      addLog(`Resposta do Llama: ${response.length} caracteres`);
    } catch (error) {
      addLog(`Erro na resposta: ${error}`);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <h2 className="text-2xl font-bold">Teste de Funcionalidades</h2>

      <Card className="p-4">
        <h3 className="text-lg font-semibold mb-4">1. Upload de Arquivo</h3>
        <input
          type="file"
          accept=".pdf"
          onChange={handleFileChange}
          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
        />
        {file && (
          <p className="mt-2 text-sm text-gray-600">
            Arquivo: {file.name} ({file.size} bytes)
          </p>
        )}
      </Card>

      <Card className="p-4">
        <h3 className="text-lg font-semibold mb-4">2. Testes</h3>
        <div className="space-y-2">
          <Button
            onClick={testLlamaConnection}
            disabled={isProcessing}
            className="mr-2"
          >
            Testar Conexão Llama
          </Button>
          <Button
            onClick={testPDFExtraction}
            disabled={!file || isProcessing}
            className="mr-2"
          >
            Testar Extração PDF
          </Button>
          <Button
            onClick={testLlamaResponse}
            disabled={!extractedText || isProcessing}
          >
            Testar Resposta Llama
          </Button>
        </div>
      </Card>

      <Card className="p-4">
        <h3 className="text-lg font-semibold mb-4">3. Logs</h3>
        <div className="bg-gray-100 p-4 rounded h-40 overflow-y-auto">
          {logs.map((log, index) => (
            <div key={index} className="text-sm font-mono">
              {log}
            </div>
          ))}
        </div>
      </Card>

      {extractedText && (
        <Card className="p-4">
          <h3 className="text-lg font-semibold mb-4">4. Texto Extraído</h3>
          <Textarea
            value={extractedText}
            readOnly
            rows={10}
            className="font-mono text-sm"
          />
        </Card>
      )}

      {llamaResponse && (
        <Card className="p-4">
          <h3 className="text-lg font-semibold mb-4">5. Resposta do Llama</h3>
          <Textarea
            value={llamaResponse}
            readOnly
            rows={10}
            className="font-mono text-sm"
          />
        </Card>
      )}
    </div>
  );
}; 