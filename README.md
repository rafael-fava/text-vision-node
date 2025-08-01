# JurisBahIA

## Sobre o Projeto

JurisBahIA é uma aplicação de inteligência artificial para análise de documentos jurídicos, desenvolvida com React, TypeScript e integração com Llama 3 local via Ollama.

## Funcionalidades

-   **Análise de PDFs**: Extração e análise de texto de documentos PDF
-   **IA Local**: Integração com Llama 3.2 via Ollama para processamento local
-   **Contexto de Conversa**: Mantém histórico da conversa para respostas consistentes
-   **Interface Moderna**: UI responsiva com Shadcn/UI e Tailwind CSS

## Tecnologias Utilizadas

-   **Frontend**: React 18, TypeScript, Vite
-   **UI**: Shadcn/UI, Tailwind CSS
-   **IA**: Llama 3.2 (via Ollama)
-   **PDF**: PDF.js para extração de texto

## Como Executar

### Pré-requisitos

-   Node.js (versão 18 ou superior)
-   Ollama instalado e configurado

### Instalação

```sh
# Clone o repositório
git clone <URL_DO_REPOSITORIO>

# Navegue para o diretório do projeto
cd jurisbah-ai

# Instale as dependências
npm install

# Inicie o servidor de desenvolvimento
npm run dev
```

### Configuração do Ollama

1. Instale o Ollama: https://ollama.ai/
2. Execute o modelo Llama 3.2:

```sh
ollama pull llama3.2:3b
ollama run llama3.2:3b
```

3. Certifique-se de que o Ollama está rodando na porta 11434

## Como Usar

1. Acesse a aplicação em `http://localhost:8080`
2. Faça upload de um arquivo PDF
3. Faça perguntas sobre o documento
4. O JurisBahIA manterá o contexto da conversa

## Estrutura do Projeto

```
src/
├── components/     # Componentes React
├── services/       # Serviços (PDF, Llama)
├── pages/          # Páginas da aplicação
├── hooks/          # Hooks customizados
└── lib/            # Utilitários
```

## Desenvolvimento

```sh
# Executar em modo desenvolvimento
npm run dev

# Build para produção
npm run build

# Preview do build
npm run preview
```

## Licença

Este projeto é privado e desenvolvido para uso específico.
