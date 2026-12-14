# Revisão técnica — Circle-Agro

## Comparação das duas entregas recebidas

A versão anterior (`Circle_Agro.zip`) tinha uma estrutura `frontend/` + `backend/`,
um esquema SQL único e um conjunto mais pequeno de rotas/controladores.

A versão mais recente (`Circle-Agro.zip`) tem uma organização diferente (`client/` + `server/`)
e uma implementação mais extensa: módulos por domínio, repositórios, serviços, validação,
middleware de autenticação/autorização, migrações numeradas, testes e interface com áreas
distintas para comprador e vendedor.

**Decisão:** a versão mais recente foi usada como base. Não se misturaram os ficheiros da
versão antiga porque os nomes, caminhos, modelos e contratos da API são diferentes; uma
cópia directa poderia quebrar a aplicação. O esquema antigo também não substitui as migrações
actuais.

## O que foi preparado nesta revisão

- Configuração da API do frontend por `VITE_API_URL`, necessária quando Vercel e Render
  têm domínios diferentes.
- CORS com lista de origens em `CLIENT_ORIGIN`.
- Fallback SPA para rotas React na Vercel.
- Blueprint inicial de Web Service para o Render.
- Exemplos de ambiente sem credenciais.
- `.gitignore` reforçado para excluir `.env`, dependências e artefactos.
- Instruções de instalação, migração e deployment.
- Script de testes do Node ajustado para descoberta automática (`node --test`).

## Limitações que continuam a exigir trabalho externo

1. O adaptador PayPay está deliberadamente desactivado e responde 503. A integração não pode
   ser concluída sem documentação oficial e credenciais do fornecedor.
2. Não foi possível validar uma ligação real a PostgreSQL nem fazer um deployment real,
   porque não foram fornecidas credenciais/instância de base de dados ou contas de hosting.
3. A execução integral de testes/build depende da reinstalação limpa das dependências com
   `npm ci`. O `node_modules` incluído no ZIP de origem estava incompleto/incompatível com
   este ambiente, por isso não foi tratado como artefacto de produção.
4. Não foram inventados serviços, credenciais, URLs de produção ou confirmação de pagamento.
