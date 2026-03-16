# NLW Operator Lab (Estudos)

Projeto para estudo em 3 etapas:

1. primeiros passos do desenvolvimento agentico
2. preparando dados para IA com JavaScript
3. integrando a API Gemini e criando interface visual

## Requisitos

- Node.js 20+
- npm

## Configuracao

1. Copie o arquivo de ambiente:
   - Windows PowerShell: `Copy-Item .env.example .env`
   - WSL/Linux: `cp .env.example .env`
2. Preencha `GEMINI_API_KEY` no `.env` (opcional para modo real).

## Rodando o projeto

1. Instale dependencias:
   - `npm install`
2. Prepare os dados de contexto:
   - `npm run prepare-data`
3. Rode em desenvolvimento:
   - `npm run dev`
4. Abra no navegador:
   - `http://localhost:3333`

## Rotas importantes

- `GET /api/health`
- `POST /api/chat`

## Observacoes

- Sem `GEMINI_API_KEY`, o projeto responde em modo mock para facilitar estudos.
- O contexto usado pelo agente e gerado em `data/processed/context.json`.
