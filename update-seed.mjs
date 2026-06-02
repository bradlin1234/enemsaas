import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function generateSeed() {
  const jsonPath = path.join(__dirname, 'src', 'data', 'questoes.json');
  const sqlPath = path.join(__dirname, 'src', 'data', 'seed.sql');

  const rawData = fs.readFileSync(jsonPath, 'utf8');
  const data = JSON.parse(rawData);
  const questoes = data.questoes;

  let sql = `-- ============================================================
-- AprovaENEM - Seed de Questões do ENEM (2019-2024)
-- Tabela: questoes
-- ============================================================

CREATE TABLE IF NOT EXISTS questoes (
  id           TEXT PRIMARY KEY,
  ano          INTEGER NOT NULL,
  numero_prova INTEGER,
  materia      TEXT NOT NULL,
  area         TEXT NOT NULL,
  assunto      TEXT,
  enunciado    TEXT NOT NULL,
  contexto     TEXT,
  alt_a        TEXT NOT NULL,
  alt_b        TEXT NOT NULL,
  alt_c        TEXT NOT NULL,
  alt_d        TEXT NOT NULL,
  alt_e        TEXT NOT NULL,
  correta      CHAR(1) NOT NULL CHECK (correta IN ('A','B','C','D','E')),
  explicacao   TEXT,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- INSERT das questões
-- ============================================================

INSERT INTO questoes (id, ano, numero_prova, materia, area, assunto, enunciado, contexto, alt_a, alt_b, alt_c, alt_d, alt_e, correta, explicacao) VALUES
`;

  const escapeSql = (str) => {
    if (!str) return "''";
    return "'" + str.replace(/'/g, "''") + "'";
  };

  const values = questoes.map(q => {
    return `(${escapeSql(q.id)}, ${q.ano}, ${q.numero_prova}, ${escapeSql(q.materia)}, ${escapeSql(q.area)}, ${escapeSql(q.assunto)}, ${escapeSql(q.enunciado)}, ${escapeSql(q.contexto)}, ${escapeSql(q.alternativas.A)}, ${escapeSql(q.alternativas.B)}, ${escapeSql(q.alternativas.C)}, ${escapeSql(q.alternativas.D)}, ${escapeSql(q.alternativas.E)}, ${escapeSql(q.correta)}, ${escapeSql(q.explicacao)})`;
  });

  sql += values.join(',\n') + ';\n';
  
  sql += `
-- ============================================================
-- Índices para melhor performance de busca
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_questoes_area ON questoes(area);
CREATE INDEX IF NOT EXISTS idx_questoes_materia ON questoes(materia);
CREATE INDEX IF NOT EXISTS idx_questoes_ano ON questoes(ano);
CREATE INDEX IF NOT EXISTS idx_questoes_assunto ON questoes(assunto);
`;

  fs.writeFileSync(sqlPath, sql, 'utf8');
  console.log('✅ seed.sql atualizado com ' + questoes.length + ' questões!');
}

generateSeed();
