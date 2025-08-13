# CIMAGPT

## Sobre o Projeto

CIMAGPT é uma aplicação de inteligência artificial para análise de documentos jurídicos, desenvolvida com React, TypeScript e integração com Llama 3 local via Ollama.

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
cd cimagpt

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
4. O CIMAGPT manterá o contexto da conversa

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

Passo a Passo para Configuração do Azure AD no Tenant FIEB/FBERT

Este guia orientará o administrador do tenant FIEB/FBERT a configurar o registro do aplicativo no Azure AD e fornecer as informações necessárias para integração.

Pré-requisitos
Acesso administrativo ao Azure AD da FIEB/FBERT

Permissões para registrar aplicativos no Azure AD

Passo 1: Acessar o Portal do Azure AD
Acesse o Portal do Azure

Faça login com uma conta de administrador do tenant FIEB/FBERT

Passo 2: Registrar um Novo Aplicativo
No menu à esquerda, selecione Azure AD

No painel esquerdo, selecione Registros de aplicativo

Clique em Novo registro

Passo 3: Configurar o Registro do Aplicativo
Nome: Digite um nome descritivo para o aplicativo (ex: "App FIEB Autenticação")

Tipos de conta suportados:

Selecione "Contas somente neste diretório organizacional (Somente FIEB - único locatário)"

URI de redirecionamento (opcional):

Para aplicativos web: https://seusite.com/auth-callback

Para SPA: http://localhost:3000/auth-callback

(Substitua pela URL real do seu aplicativo)

Clique em Registrar

Passo 4: Configurar Autenticação (Opcional)
No menu à esquerda do aplicativo registrado, selecione Autenticação

Adicione URIs de redirecionamento adicionais se necessário

Marque Tokens de acesso e Tokens de ID em "Concessão implícita e fluxos híbridos" se necessário

Passo 5: Configurar Permissões de API
No menu à esquerda, selecione Permissões de API

Clique em Adicionar uma permissão

Selecione Microsoft Graph

Adicione as permissões necessárias (geralmente openid, profile, email)

Passo 6: Coletar as Informações Necessárias
Após o registro, você precisará me fornecer as seguintes informações:

ID do Locatário (Tenant ID):

No painel de visão geral do aplicativo, copie o ID do Diretório (locatário)

ID do Cliente (Client ID):

No painel de visão geral do aplicativo, copie o ID do Aplicativo (cliente)

URI de Redirecionamento:

O mesmo que foi configurado no Passo 3

URI do aplicativo (se aplicável):

No menu à esquerda, selecione Expor uma API

Copie o URI da aplicação (formato: api://{ClientID})

Passo 7: Criar um Segredo do Cliente (Opcional)
Se o aplicativo precisar de autenticação confidencial:

No menu à esquerda, selecione Certificados e segredos

Clique em Novo segredo do cliente

Adicione uma descrição e selecione o período de expiração

Clique em Adicionar

Copie imediatamente o valor do segredo (não será mostrado novamente)

Informações a Serem Fornecidas
Por favor, envie as seguintes informações para o desenvolvedor:

Tenant ID (ID do Diretório)

Client ID (ID do Aplicativo)

URI de Redirecionamento configurado

Segredo do Cliente (se aplicável)

Qualquer configuração especial necessária

Observações Importantes
Mantenha as credenciais em sigilo

O segredo do cliente só é mostrado uma vez - armazene-o com segurança

Para ambientes de produção, considere usar certificados em vez de segredos do cliente

Revise regularmente as permissões concedidas ao aplicativo
