# TMS.md — convenções do Circle-Agro

MVP de economia agrícola em Angola. Interface e mensagens em **português**; moeda **Kz (AOA)**.

## Estrutura
- Monorepo: `client/` (React + Vite + Tailwind + Lucide + react-router-dom) e `server/` (Node + Express + PostgreSQL via `pg`).
- Nomes de pastas, ficheiros e identificadores de domínio em português (`utilizadores`, `produtos`, `pedidos`, `autorizacao.js`). Comentários e mensagens de erro da API em português.
- Ficheiros de camada no servidor: `routes/` → `controllers/` → `services/` → `repositories/`. Validação em `validators/`, middlewares em `middlewares/`.
- Migrações SQL numeradas em `server/src/db/migrations/` (`001_schema.sql`, ...). Aplicar com `npm run migrate` em `server/`. Nunca editar uma migração já aplicada; criar a seguinte.

## Ambiente
- O `.env` real fica na **raiz** do projeto (`Circle-Agro/.env`), não em `server/`. `server/src/config/env.js` carrega-o explicitamente. Não ler nem escrever `.env` diretamente; usar `request_credentials`.
- Modelo das variáveis: `server/.env.example`. Variáveis: `PORT`, `CLIENT_ORIGIN`, `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRA`.
- Portas: API `3001`, cliente Vite `5173`. O Vite faz proxy de `/api` para a API. Ambos escutam em `0.0.0.0`.

## Comandos
- Cliente: `npm run dev`, `npm run build`.
- Servidor: `npm run dev` (com `--watch`), `npm run migrate`, `npm test`.

## Regras de domínio
- Cada conta tem um único `papel`: `comprador` ou `vendedor`. As rotas e a UI filtram por papel; nunca mostrar funcionalidades do outro papel.
- Preços em `NUMERIC(12,2)` na BD; formatar com `client/src/utils/formatKz.js`, nunca com `toFixed` ad hoc.
- Estados do pedido: `pendente`, `confirmado`, `entregue`, `cancelado`. Mudanças de estado validadas no serviço, não só na UI.

## Pendências conhecidas
- `npm audit` do cliente reporta 4 vulnerabilidades (2 moderadas, 2 altas). Não corrigir com `--force` sem aprovação, porque pode trocar versões major.
- Os testes em `server/tests/` cobrem validadores, middlewares e um smoke de HTTP sobre `app.js` (sem BD). Não há testes de integração com a BD. Um ficheiro de teste vazio passa no `node --test` sem falhar, por isso não deixar testes vazios.
