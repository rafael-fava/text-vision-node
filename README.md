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

Configuração de Domínios FIEB para Autenticação Azure AD

Opção 1: Verificação via DNS (Recomendada para Administradores de Domínio)
Instruções para o Administrador de TI da FIEB:
Por favor, adicione os seguintes registros DNS para verificação dos domínios:

Para fieb.org.br:

Tipo de Registro: TXT
Nome/Host: @
Valor: MS=ms50703314
TTL: 3600

OU (alternativa MX)

Tipo de Registro: MX
Nome/Host: @
Valor: ms50703314.msv1.invalid
Prioridade: 32767
TTL: 3600

Para fbert.org.br:

Tipo de Registro: TXT
Nome/Host: @
Valor: MS=ms42511646
TTL: 3600

OU (alternativa MX)

Tipo de Registro: MX
Nome/Host: @
Valor: ms42511646.msv1.invalid
Prioridade: 32767
TTL: 3600

Avisos importantes:

Esses registros devem ser adicionados no painel de DNS do registrador dos domínios (ex: Registro.br, Cloudflare)

A propagação pode levar até 24 horas

Envie confirmação quando concluir

Opção 2: Configuração B2B/Multitenant (Alternativa sem DNS)
E-mail para o Administrador Azure AD da FIEB:

Assunto: Solicitação de Configuração para Integração com Azure AD

Prezado Administrador,

Para permitir o acesso dos usuários @fieb.org.br e @fbert.org.br ao nosso aplicativo (Client ID: 51ea3bb4-2c6a-4b50-b390-c6ab992f8690), solicitamos uma das seguintes ações:

1. **Consentimento Administrativo Global**:

    - Acesse este link para aprovação automática:
      [https://login.microsoftonline.com/fieb.org.br/adminconsent?client_id=51ea3bb4-2c6a-4b50-b390-c6ab992f8690&redirect_uri=http://localhost:8080]

2. **Configuração B2B Collaboration**:
    - No tenant da FIEB, acesse:
      Azure AD > External Identities > Cross-tenant access settings
    - Adicione nosso Tenant ID: [d7825ede-f604-456b-97d0-eb20fe9bfb6c]
    - Habilite "B2B collaboration" para acesso inbound

Esta configuração permitirá que todos os usuários válidos da FIEB acessem nosso sistema sem necessidade de convites individuais.

Atenciosamente,
[Seu Nome]
[Seu Contato]

Opção 3: Configuração de B2B Direct Connect
(Acesso direto sem convites para usuários da FIEB)

Esta opção permite que usuários @fieb.org.br e @fbert.org.br acessem recursos específicos no seu tenant sem serem adicionados como convidados no seu Azure AD. Ideal para integrações temporárias ou acesso a APIs/documentos compartilhados.

Pré-requisitos
✔️ Seu Tenant ID: d7825ede-f604-456b-97d0-eb20fe9bfb6c (substitua pelo seu se necessário)
✔️ Tenant ID da FIEB: d2629842-54c3-41ec-bab5-2adeebe939c3
✔️ Acesso de administrador em ambos os tenants.

Passo a Passo

1. No Seu Tenant (Configuração Inbound)
   Acesse:
   Azure Portal > Azure Active Directory > External Identities > Cross-tenant access settings.

Selecione o tenant da FIEB ou clique em "+ Add organization" e insira o Tenant ID d2629842-54c3-41ec-bab5-2adeebe939c3.

Na aba B2B Direct Connect:

Access status: Allow access

Applies to: All users and groups (ou selecione grupos específicos)

Ative a opção (se desejado):

text
☑ Automatic redemption  
(Remove a necessidade de usuários aceitarem convites manualmente)

Clique em Save.

2. No Tenant da FIEB (Configuração Outbound)
   Peça ao administrador da FIEB que execute:

Acesse:
Azure Portal > Azure Active Directory > External Identities > Cross-tenant access settings.

Adicione seu Tenant ID (d7825ede-f604-456b-97d0-eb20fe9bfb6c).

Na aba B2B Direct Connect:

Access status: Allow access

Applies to: All users and groups

Ative a mesma opção de Automatic redemption (caso você tenha ativado no seu lado).

Salve as alterações.
