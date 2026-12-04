-- Yoté Digital - esquema PostgreSQL (compatível com Supabase). Uso OPCIONAL.

CREATE TABLE IF NOT EXISTS partidas_ativas (
    id UUID PRIMARY KEY,
    turno_atual VARCHAR(10) NOT NULL CHECK (turno_atual IN ('WHITE', 'BLACK')),
    fase_turno VARCHAR(30) NOT NULL DEFAULT 'NORMAL_TURN',
    reserva_brancas SMALLINT NOT NULL DEFAULT 12 CHECK (reserva_brancas BETWEEN 0 AND 12),
    reserva_pretas SMALLINT NOT NULL DEFAULT 12 CHECK (reserva_pretas BETWEEN 0 AND 12),
    capturas_brancas SMALLINT NOT NULL DEFAULT 0 CHECK (capturas_brancas BETWEEN 0 AND 12),
    capturas_pretas SMALLINT NOT NULL DEFAULT 0 CHECK (capturas_pretas BETWEEN 0 AND 12),
    estado_tabuleiro JSONB NOT NULL, -- matriz 5x6
    vencedor VARCHAR(10),
    motivo_vitoria VARCHAR(20),
    contagem_turnos INTEGER NOT NULL DEFAULT 1,
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS historico_partidas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vencedor VARCHAR(10) NOT NULL CHECK (vencedor IN ('WHITE', 'BLACK', 'DRAW')),
    motivo_vitoria VARCHAR(20) NOT NULL CHECK (motivo_vitoria IN ('ELIMINATION', 'BLOCKADE', 'DRAW')),
    total_turnos INTEGER NOT NULL CHECK (total_turnos > 0),
    finalizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_partidas_ativas_atualizado_em ON partidas_ativas (atualizado_em DESC);
CREATE INDEX IF NOT EXISTS idx_historico_finalizado_em ON historico_partidas (finalizado_em DESC);

-- Segurança (Supabase): o app não tem login, então a chave anônima só pode
-- gravar e ler dados de partidas. Não guarde dados pessoais nestas tabelas.
ALTER TABLE partidas_ativas ENABLE ROW LEVEL SECURITY;
ALTER TABLE historico_partidas ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS partidas_acesso_anonimo ON partidas_ativas;
CREATE POLICY partidas_acesso_anonimo ON partidas_ativas FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS historico_leitura ON historico_partidas;
CREATE POLICY historico_leitura ON historico_partidas FOR SELECT USING (true);

DROP POLICY IF EXISTS historico_insercao ON historico_partidas;
CREATE POLICY historico_insercao ON historico_partidas FOR INSERT WITH CHECK (true);
