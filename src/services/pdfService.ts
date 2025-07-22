// Serviço para extrair texto de PDFs usando pdfjs-dist (compatível com navegador)
import * as pdfjsLib from 'pdfjs-dist';

// Desabilitar o worker para evitar problemas de carregamento
pdfjsLib.GlobalWorkerOptions.workerSrc = '';

// Função auxiliar para carregar PDF sem worker
const loadPDFWithoutWorker = async (arrayBuffer: ArrayBuffer) => {
  try {
    return await pdfjsLib.getDocument({ 
      data: arrayBuffer,
      useWorkerFetch: false,
      isEvalSupported: false,
      useSystemFonts: true
    }).promise;
  } catch (error) {
    console.log('Tentativa sem worker falhou, tentando com worker inline...');
    
    // Fallback: configurar worker inline
    pdfjsLib.GlobalWorkerOptions.workerSrc = `data:application/javascript;base64,${btoa(
      `importScripts('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js');`
    )}`;
    
    return await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  }
};

export class PDFService {
  async extractText(file: File): Promise<string> {
    try {
      console.log('Iniciando extração de texto do PDF...');
      
      // Converter File para ArrayBuffer
      const arrayBuffer = await file.arrayBuffer();
      console.log('ArrayBuffer criado, tamanho:', arrayBuffer.byteLength);
      
      // Carregar o documento PDF usando a função auxiliar
      const pdfDocument = await loadPDFWithoutWorker(arrayBuffer);
      console.log('PDF carregado, número de páginas:', pdfDocument.numPages);
      
      let fullText = '';
      
      // Extrair texto de cada página
      for (let pageNumber = 1; pageNumber <= pdfDocument.numPages; pageNumber++) {
        console.log(`Processando página ${pageNumber}/${pdfDocument.numPages}`);
        
        const page = await pdfDocument.getPage(pageNumber);
        const textContent = await page.getTextContent();
        
        // Combinar todos os itens de texto da página
        const pageText = textContent.items
          .map((item: any) => item.str)
          .join(' ');
        
        fullText += pageText + '\n\n';
      }
      
      console.log('Extração concluída, texto total:', fullText.length, 'caracteres');
      return fullText.trim();
      
    } catch (error) {
      console.error('Erro detalhado ao extrair texto do PDF:', error);
      throw new Error(`Não foi possível extrair o texto do PDF: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
    }
  }

  validatePDF(file: File): boolean {
    return file.type === 'application/pdf' && file.size > 0;
  }

  formatText(text: string): string {
    // Limpar e formatar o texto extraído
    return text
      .replace(/\s+/g, ' ') // Substituir múltiplos espaços por um único
      .replace(/\n\s*\n/g, '\n\n') // Limpar quebras de linha excessivas
      .trim();
  }
}