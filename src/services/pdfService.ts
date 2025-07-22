// Serviço para extrair texto de PDFs usando pdf-parse
import pdfParse from 'pdf-parse';

export class PDFService {
  async extractText(file: File): Promise<string> {
    try {
      // Converter File para ArrayBuffer
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      
      // Extrair texto usando pdf-parse
      const data = await pdfParse(buffer);
      
      return data.text;
    } catch (error) {
      console.error('Erro ao extrair texto do PDF:', error);
      throw new Error('Não foi possível extrair o texto do PDF. Verifique se o arquivo é válido.');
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