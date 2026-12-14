-- Pagamentos ligados a pedidos. Um pedido pode ter várias tentativas de pagamento;
-- o estado do pedido não muda aqui: só o serviço de pagamentos atualiza este registo.
CREATE TABLE IF NOT EXISTS pagamentos (
  id SERIAL PRIMARY KEY,
  pedido_id INTEGER NOT NULL REFERENCES pedidos(id) ON DELETE RESTRICT,
  estado VARCHAR(12) NOT NULL DEFAULT 'pendente'
    CHECK (estado IN ('pendente', 'pago', 'falhou')),
  valor_kz NUMERIC(12,2) NOT NULL CHECK (valor_kz >= 0),
  referencia UUID NOT NULL UNIQUE,
  id_externo VARCHAR(120),
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_pagamentos_pedido ON pagamentos(pedido_id);
