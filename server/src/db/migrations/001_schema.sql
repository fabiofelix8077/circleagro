CREATE TABLE IF NOT EXISTS utilizadores (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  telefone VARCHAR(20),
  palavra_passe_hash TEXT NOT NULL,
  papel VARCHAR(10) NOT NULL CHECK (papel IN ('comprador', 'vendedor')),
  provincia VARCHAR(60),
  municipio VARCHAR(60),
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS produtos (
  id SERIAL PRIMARY KEY,
  vendedor_id INTEGER NOT NULL REFERENCES utilizadores(id) ON DELETE CASCADE,
  nome VARCHAR(120) NOT NULL,
  categoria VARCHAR(60) NOT NULL,
  descricao TEXT,
  unidade VARCHAR(10) NOT NULL CHECK (unidade IN ('kg', 'saco', 'caixa', 'unidade')),
  preco_kz NUMERIC(12,2) NOT NULL CHECK (preco_kz >= 0),
  quantidade_disponivel INTEGER NOT NULL DEFAULT 0 CHECK (quantidade_disponivel >= 0),
  provincia VARCHAR(60),
  ativo BOOLEAN NOT NULL DEFAULT TRUE,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_produtos_vendedor ON produtos(vendedor_id);
CREATE INDEX IF NOT EXISTS idx_produtos_categoria ON produtos(categoria);

CREATE TABLE IF NOT EXISTS pedidos (
  id SERIAL PRIMARY KEY,
  comprador_id INTEGER NOT NULL REFERENCES utilizadores(id) ON DELETE RESTRICT,
  estado VARCHAR(12) NOT NULL DEFAULT 'pendente'
    CHECK (estado IN ('pendente', 'confirmado', 'entregue', 'cancelado')),
  total_kz NUMERIC(12,2) NOT NULL CHECK (total_kz >= 0),
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_pedidos_comprador ON pedidos(comprador_id);

CREATE TABLE IF NOT EXISTS itens_pedido (
  id SERIAL PRIMARY KEY,
  pedido_id INTEGER NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  produto_id INTEGER NOT NULL REFERENCES produtos(id) ON DELETE RESTRICT,
  quantidade INTEGER NOT NULL CHECK (quantidade > 0),
  preco_unitario_kz NUMERIC(12,2) NOT NULL CHECK (preco_unitario_kz >= 0)
);

CREATE INDEX IF NOT EXISTS idx_itens_pedido_pedido ON itens_pedido(pedido_id);
