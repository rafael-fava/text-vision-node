// Serviço para detectar e processar diferentes tipos de arquivos
// Suporta imagens, documentos Word, planilhas Excel e outros formatos

export interface FileInfo {
    name: string;
    type: string;
    size: number;
    extension: string;
    category: "document" | "spreadsheet" | "pdf" | "other";
}

export class FileService {
    // Detectar o tipo de arquivo baseado na extensão e MIME type
    detectFileType(file: File): FileInfo {
        const extension = file.name.split(".").pop()?.toLowerCase() || "";
        const mimeType = file.type.toLowerCase();

        let category: FileInfo["category"] = "other";

        // PDFs
        if (mimeType === "application/pdf" || extension === "pdf") {
            category = "pdf";
        }
        // Documentos Word
        else if (
            mimeType.includes("word") ||
            mimeType.includes("document") ||
            ["doc", "docx", "rtf", "odt"].includes(extension)
        ) {
            category = "document";
        }
        // Planilhas Excel
        else if (
            mimeType.includes("spreadsheet") ||
            mimeType.includes("excel") ||
            ["xls", "xlsx", "csv", "ods"].includes(extension)
        ) {
            category = "spreadsheet";
        }

        return {
            name: file.name,
            type: file.type,
            size: file.size,
            extension,
            category,
        };
    }

    // Gerar contexto apropriado para cada tipo de arquivo
    generateFileContext(file: File): string {
        const fileInfo = this.detectFileType(file);
        const sizeKB = (file.size / 1024).toFixed(1);

        switch (fileInfo.category) {
            case "document":
                return this.generateDocumentContext(fileInfo, sizeKB);
            case "spreadsheet":
                return this.generateSpreadsheetContext(fileInfo, sizeKB);
            case "pdf":
                return this.generatePDFContext(fileInfo, sizeKB);
            default:
                return this.generateGenericContext(fileInfo, sizeKB);
        }
    }

    private generateDocumentContext(
        fileInfo: FileInfo,
        sizeKB: string
    ): string {
        return `📄 **DOCUMENTO DE TEXTO ANEXADO**

**Detalhes do arquivo:**
• Nome: ${fileInfo.name}
• Formato: ${fileInfo.extension.toUpperCase()}
• Tamanho: ${sizeKB} KB
• Tipo: Documento de texto

**Formatos suportados:**
• Microsoft Word (.doc, .docx)
• Rich Text Format (.rtf)
• OpenDocument Text (.odt)

**Capacidades de análise:**
• Extração de texto estruturado
• Análise de conteúdo jurídico
• Identificação de cláusulas e termos
• Resumo de documentos legais

**Observações:**
Documentos Word podem conter formatação rica, tabelas e elementos gráficos que serão analisados como texto.

**Sugestões de uso:**
- Peça para resumir o documento
- Solicite análise de cláusulas específicas
- Pergunte sobre termos jurídicos encontrados
- Peça para identificar partes importantes`;
    }

    private generateSpreadsheetContext(
        fileInfo: FileInfo,
        sizeKB: string
    ): string {
        return `📊 **PLANILHA ANEXADA**

**Detalhes do arquivo:**
• Nome: ${fileInfo.name}
• Formato: ${fileInfo.extension.toUpperCase()}
• Tamanho: ${sizeKB} KB
• Tipo: Planilha de dados

**Formatos suportados:**
• Microsoft Excel (.xls, .xlsx)
• CSV (.csv)
• OpenDocument Spreadsheet (.ods)

**Capacidades de análise:**
• Análise de dados tabulares
• Identificação de padrões numéricos
• Resumo de informações financeiras
• Análise de cronogramas e prazos

**Observações:**
Planilhas contêm dados estruturados que podem incluir informações financeiras, cronogramas, listas de processos e outros dados relevantes para questões jurídicas.

**Sugestões de uso:**
- Peça para analisar dados financeiros
- Solicite resumo de cronogramas
- Pergunte sobre padrões nos dados
- Peça para identificar informações relevantes`;
    }

    private generatePDFContext(fileInfo: FileInfo, sizeKB: string): string {
        return `📋 **DOCUMENTO PDF ANEXADO**

**Detalhes do arquivo:**
• Nome: ${fileInfo.name}
• Formato: PDF
• Tamanho: ${sizeKB} KB
• Tipo: Documento portátil

**Capacidades de análise:**
• Extração completa de texto
• Análise de documentos jurídicos
• Identificação de cláusulas e termos
• Resumo de contratos e petições

**Observações:**
PDFs podem conter texto selecionável ou ser documentos escaneados. O sistema tentará extrair o máximo de texto possível.

**Sugestões de uso:**
- Peça para resumir o documento
- Solicite análise de cláusulas específicas
- Pergunte sobre termos jurídicos
- Peça para identificar partes importantes`;
    }

    private generateGenericContext(fileInfo: FileInfo, sizeKB: string): string {
        return `📎 **ARQUIVO ANEXADO**

**Detalhes do arquivo:**
• Nome: ${fileInfo.name}
• Formato: ${fileInfo.extension.toUpperCase()}
• Tamanho: ${sizeKB} KB
• Tipo MIME: ${fileInfo.type}

**Observações:**
Este tipo de arquivo pode não ser totalmente compatível com a análise de texto. O sistema tentará extrair informações disponíveis.

**Sugestões:**
- Descreva o conteúdo do arquivo
- Pergunte sobre informações específicas
- Solicite análise do que for possível extrair`;
    }

    // Validar se o arquivo é suportado
    isSupportedFile(file: File): boolean {
        const fileInfo = this.detectFileType(file);
        const supportedExtensions = [
            // Documentos
            "pdf",
            "doc",
            "docx",
            "rtf",
            "odt",
            // Planilhas
            "xls",
            "xlsx",
            "csv",
            "ods",
            // Outros
            "txt",
        ];

        return (
            supportedExtensions.includes(fileInfo.extension) ||
            file.type === "application/pdf" ||
            file.type.includes("word") ||
            file.type.includes("excel") ||
            file.type.includes("spreadsheet")
        );
    }

    // Obter ícone apropriado para o tipo de arquivo
    getFileIcon(category: FileInfo["category"]): string {
        switch (category) {
            case "document":
                return "📄";
            case "spreadsheet":
                return "📊";
            case "pdf":
                return "📋";
            default:
                return "📎";
        }
    }
}

export const fileService = new FileService();
