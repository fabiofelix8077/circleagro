# Circle-Agro / KULIMA CIRCULAR

Plataforma web para aproximar vendedores de produtos agrícolas e compradores em Angola.
Esta versão substitui a estrutura antiga `frontend/backend` por `client/server` e inclui
autenticação, catálogo, gestão de produtos, carrinho, pedidos e uma base para pagamentos.

## Estado funcional verificado por análise do código

- Registo e início de sessão com palavra-passe cifrada e token JWT.
- Perfis separados: `comprador` e `vendedor`.
- Catálogo com pesquisa/filtros.
- CRUD de produtos do vendedor.
- Carrinho e criação de pedidos, com cálculo dos preços no servidor.
- Separação de pedidos por vendedor e controlo de stock em transação.
- Estados do pedido e permissões por papel.
- Migrações SQL versionadas.
- Estrutura de pagamentos preparada, mas **a integração PayPay não está activa**:
  o adaptador responde HTTP 503 até serem fornecidos endpoint, credenciais e documentação
  técnica oficiais. Não considerar pagamentos reais disponíveis nesta versão.

## Requisitos

- Node.js 20 LTS ou superior (o `package.json` do servidor aceita Node >=18.11).
- PostgreSQL 14 ou superior.
- npm.

## Desenvolvimento local

1. Criar uma base PostgreSQL chamada `circle_agro`.
2. Copiar `.env.example` para `.env` na raiz e preencher `DATABASE_URL` e `JWT_SECRET`.
3. Instalar e executar o backend:

   ```bash
   cd server
   npm ci
   npm run migrate
   npm run dev
   ```

4. Noutro terminal, instalar e executar o frontend:

   ```bash
   cd client
   npm ci
   npm run dev
   ```

5. Abrir `http://localhost:5173`. O Vite encaminha `/api` para `http://localhost:3001`.

## Deployment recomendado

### 1. Base de dados PostgreSQL

Criar uma instância PostgreSQL gerida (por exemplo, Render PostgreSQL, Supabase ou Neon).
Guardar a URL de ligação privada/externa indicada pelo fornecedor. Se o fornecedor exigir
SSL, usar a URL com o parâmetro SSL recomendado pelo próprio fornecedor (por exemplo,
`sslmode=require`). Não colocar a URL no código nem no GitHub.

Executar as migrações uma vez, a partir de um ambiente com acesso à base de dados:

```bash
cd server
DATABASE_URL="URL_POSTGRESQL" npm ci
DATABASE_URL="URL_POSTGRESQL" npm run migrate
```

Se o terminal não aceitar a sintaxe de variáveis acima, definir `DATABASE_URL` no ambiente
antes de executar `npm run migrate`.

### 2. Backend no Render

- Importar este repositório no Render.
- O ficheiro `render.yaml` define um Web Service com `rootDir: server`.
- Confirmar Node, `npm ci` e `npm start`.
- Definir `DATABASE_URL` com a URL PostgreSQL.
- Definir `CLIENT_ORIGIN` com o domínio exacto do frontend, por exemplo
  `https://circle-agro.vercel.app`. Para permitir mais do que uma origem, separar por vírgulas.
- `JWT_SECRET` é gerado pelo blueprint. Se configurar manualmente, usar um segredo aleatório
  forte com pelo menos 32 caracteres.
- A rota de verificação é `https://DOMINIO-API/api/saude`.

### 3. Frontend na Vercel

- Importar o mesmo repositório na Vercel.
- Definir **Root Directory** como `client`.
- Build command: `npm run build`.
- Output directory: `dist`.
- Definir a variável de ambiente `VITE_API_URL` com a origem do backend, sem `/api`,
  por exemplo `https://circle-agro-api.onrender.com`.
- Fazer novo deployment depois de configurar a variável.
- `client/vercel.json` assegura o fallback das rotas React para `index.html`.

### 4. Configuração CORS

No serviço do Render, `CLIENT_ORIGIN` deve conter o domínio público exacto da Vercel
(e o domínio personalizado, se existir), separados por vírgulas. Não usar `*` em produção.

## Variáveis do servidor

| Variável | Obrigatória | Descrição |
|---|---:|---|
| `DATABASE_URL` | Sim | URL PostgreSQL |
| `JWT_SECRET` | Sim | Segredo de assinatura JWT |
| `CLIENT_ORIGIN` | Sim em produção | Origens permitidas, separadas por vírgulas |
| `PORT` | Não | Definida automaticamente pelo Render |
| `JWT_EXPIRA` | Não | Validade do token; predefinição `7d` |

## Antes de abrir ao público

- [ ] Criar PostgreSQL e executar `npm run migrate`.
- [ ] Configurar `DATABASE_URL`, `JWT_SECRET` e `CLIENT_ORIGIN`.
- [ ] Publicar frontend com `VITE_API_URL`.
- [ ] Testar `/api/saude`, registo, login, criação de produto, compra e cancelamento.
- [ ] Confirmar backups e política de retenção do fornecedor PostgreSQL.
- [ ] Activar domínio e HTTPS.
- [ ] Integrar e testar um gateway de pagamento real antes de anunciar pagamentos online.

## Testes

- Servidor: `cd server && npm ci && npm test`
- Cliente: `cd client && npm ci && npm test`
- Build: `cd client && npm run build`

Os testes do servidor que importam a aplicação necessitam de `DATABASE_URL` e `JWT_SECRET`
definidos no ambiente, embora os testes HTTP de rotas não façam consultas reais à base de dados.
