# ClipMaker Sandro Lab

Projeto de estudos da NLW focado em transformar videos longos em cortes curtos com ajuda de IA.

## Demo

- Link local: `http://localhost:3333`
- GIF da demo: adicione em `docs/demo.gif` para exibir no GitHub.

## Fluxo da aplicacao

1. Upload do video no Cloudinary
2. Espera da transcricao com polling
3. Envio da transcricao para Gemini
4. IA retorna o melhor trecho no formato `so_xx,eo_yy`
5. App monta URL do video cortado
6. Usuario assiste ou baixa o clip final

## Arquitetura (alto nivel)

- Frontend (pagina unica): `public/index.html`
- API local de suporte: `src/server.js` e rotas em `src/routes`
- Servicos IA e dados: `src/services`
- Scripts auxiliares: `scripts/prepare-data.js`

## Funcionalidades de portfolio

- Upload com Cloudinary Upload Widget
- Interface moderna com Tailwind + GSAP + Lucide
- Botao para copiar link do clip gerado
- Historico local dos ultimos 5 cortes
- Links diretos para assistir e baixar clip

## Requisitos

- Node.js 20+
- npm

## Como rodar

1. `npm install`
2. `npm run prepare-data`
3. `npm run dev`
4. Abra `http://localhost:3333`

## Timeline por aulas

1. Aula 1: upload no Cloudinary e base do fluxo
2. Aula 2: espera da transcricao (polling)
3. Aula 3: Gemini para selecionar momento viral e render do clip final

## Observacoes

- A Gemini API Key e inserida no campo da interface para gerar o corte viral.
- Cloudinary padrao no app: `dqntrqpm` com preset `upload_nlw`.
