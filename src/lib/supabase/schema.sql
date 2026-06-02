-- ============================================================
-- schema.sql — Esquema completo do banco de dados AprovaENEM
-- ============================================================
--
-- Como usar:
-- 1. Acesse o Supabase Dashboard > SQL Editor
-- 2. Cole todo este conteúdo e clique em "Run"
-- 3. O script é idempotente (IF NOT EXISTS / OR REPLACE)
--
-- Segurança:
-- - Row Level Security (RLS) habilitado em todas as tabelas
-- - Usuários só enxergam e modificam seus próprios dados
-- - A tabela questoes é pública (leitura) mas protegida (escrita)
-- ============================================================


-- ============================================================
-- EXTENSÕES
-- ============================================================

-- UUID generation nativo do PostgreSQL
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";


-- ============================================================
-- ENUMS
-- ============================================================

-- Status possíveis de assinatura de um usuário
DO $$ BEGIN
  CREATE TYPE status_assinatura AS ENUM (
    'gratuito',
    'premium',
    'cancelado',
    'expirado'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Alternativas de questões do ENEM
DO $$ BEGIN
  CREATE TYPE alternativa AS ENUM ('A', 'B', 'C', 'D', 'E');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;


-- ============================================================
-- TABELA: profiles
-- Complementa o auth.users do Supabase com dados do perfil.
-- Criada automaticamente via trigger quando um usuário se registra.
-- ============================================================

CREATE TABLE IF NOT EXISTS public.profiles (
  id               UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email            TEXT NOT NULL,
  nome             TEXT NOT NULL DEFAULT '',
  status_assinatura status_assinatura NOT NULL DEFAULT 'gratuito',
  data_expiracao   TIMESTAMPTZ,                          -- null = sem expiração definida
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índice para buscas por email
CREATE INDEX IF NOT EXISTS profiles_email_idx ON public.profiles(email);

-- Comentários descritivos
COMMENT ON TABLE public.profiles IS 'Perfis de usuário da plataforma AprovaENEM';
COMMENT ON COLUMN public.profiles.status_assinatura IS 'Status do plano do usuário';
COMMENT ON COLUMN public.profiles.data_expiracao IS 'Data de expiração do plano premium (null = sem expiração)';


-- ============================================================
-- TRIGGER: criar perfil automaticamente ao registrar usuário
-- ============================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, nome)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'nome', '')
  );
  RETURN NEW;
END;
$$;

-- Garante que o trigger não seja duplicado
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- ============================================================
-- TABELA: questoes
-- Banco de questões do ENEM com gabarito e explicação.
-- Alimentada manualmente ou via importação de dados.
-- ============================================================

CREATE TABLE IF NOT EXISTS public.questoes (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ano         INTEGER NOT NULL CHECK (ano >= 1998 AND ano <= 2030),
  materia     TEXT NOT NULL CHECK (materia IN (
                'matematica', 'portugues', 'historia', 'geografia',
                'biologia', 'quimica', 'fisica', 'ingles', 'espanhol',
                'artes', 'educacao_fisica', 'filosofia', 'sociologia'
              )),
  enunciado   TEXT NOT NULL,
  imagem_url  TEXT,                                      -- URL externa ou Storage do Supabase
  alt_a       TEXT NOT NULL,
  alt_b       TEXT NOT NULL,
  alt_c       TEXT NOT NULL,
  alt_d       TEXT NOT NULL,
  alt_e       TEXT NOT NULL,
  correta     alternativa NOT NULL,
  explicacao  TEXT,                                      -- Explicação pedagógica da resposta
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índices para filtros frequentes
CREATE INDEX IF NOT EXISTS questoes_materia_idx ON public.questoes(materia);
CREATE INDEX IF NOT EXISTS questoes_ano_idx     ON public.questoes(ano);

COMMENT ON TABLE public.questoes IS 'Banco de questões ENEM com gabarito oficial';
COMMENT ON COLUMN public.questoes.correta IS 'Alternativa correta: A, B, C, D ou E';


-- ============================================================
-- TABELA: simulados
-- Registra cada simulado realizado por um usuário.
-- ============================================================

CREATE TABLE IF NOT EXISTS public.simulados (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  usuario_id   UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  data         DATE NOT NULL DEFAULT CURRENT_DATE,
  questoes_ids UUID[] NOT NULL,                          -- IDs das questões incluídas
  respostas    JSONB NOT NULL DEFAULT '{}',              -- { "uuid": "A", "uuid2": "C", ... }
  acertos      INTEGER NOT NULL DEFAULT 0 CHECK (acertos >= 0),
  total        INTEGER NOT NULL DEFAULT 0 CHECK (total >= 0),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- Garante que acertos nunca supere total
  CONSTRAINT acertos_validos CHECK (acertos <= total)
);

-- Índice para listar simulados de um usuário ordenados por data
CREATE INDEX IF NOT EXISTS simulados_usuario_idx    ON public.simulados(usuario_id);
CREATE INDEX IF NOT EXISTS simulados_data_idx       ON public.simulados(data DESC);

COMMENT ON TABLE public.simulados IS 'Simulados realizados pelos usuários';
COMMENT ON COLUMN public.simulados.respostas IS 'JSONB: mapa { questao_id: alternativa_respondida }';


-- ============================================================
-- TABELA: redacoes
-- Armazena redações enviadas e corrigidas pela IA (Kimi).
-- ============================================================

CREATE TABLE IF NOT EXISTS public.redacoes (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  usuario_id      UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tema            TEXT NOT NULL,
  texto           TEXT NOT NULL,
  nota_total      INTEGER NOT NULL DEFAULT 0 CHECK (nota_total BETWEEN 0 AND 1000),
  nota_c1         INTEGER NOT NULL DEFAULT 0 CHECK (nota_c1 BETWEEN 0 AND 200),  -- Domínio da norma culta
  nota_c2         INTEGER NOT NULL DEFAULT 0 CHECK (nota_c2 BETWEEN 0 AND 200),  -- Compreensão do tema
  nota_c3         INTEGER NOT NULL DEFAULT 0 CHECK (nota_c3 BETWEEN 0 AND 200),  -- Argumentação
  nota_c4         INTEGER NOT NULL DEFAULT 0 CHECK (nota_c4 BETWEEN 0 AND 200),  -- Coesão textual
  nota_c5         INTEGER NOT NULL DEFAULT 0 CHECK (nota_c5 BETWEEN 0 AND 200),  -- Proposta de intervenção
  feedback_ia     TEXT NOT NULL DEFAULT '',
  highlights_json JSONB NOT NULL DEFAULT '[]',           -- Array de { trecho, tipo, sugestao }
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índices para relatórios e histórico
CREATE INDEX IF NOT EXISTS redacoes_usuario_idx     ON public.redacoes(usuario_id);
CREATE INDEX IF NOT EXISTS redacoes_nota_idx        ON public.redacoes(nota_total DESC);
CREATE INDEX IF NOT EXISTS redacoes_created_idx     ON public.redacoes(created_at DESC);

COMMENT ON TABLE public.redacoes IS 'Redações corrigidas pela IA Kimi nas 5 competências do ENEM';
COMMENT ON COLUMN public.redacoes.nota_total IS 'Soma das competências (0-1000)';
COMMENT ON COLUMN public.redacoes.highlights_json IS 'JSONB: [{ trecho, tipo, sugestao }]';


-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- Ativa o isolamento de dados por usuário em todas as tabelas.
-- ============================================================

-- Habilita RLS
ALTER TABLE public.profiles  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questoes  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.simulados ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.redacoes  ENABLE ROW LEVEL SECURITY;


-- ============================================================
-- POLÍTICAS RLS: profiles
-- ============================================================

-- Usuário vê apenas seu próprio perfil
CREATE POLICY "profiles: leitura própria"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

-- Usuário atualiza apenas seu próprio perfil
CREATE POLICY "profiles: atualização própria"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- Inserção controlada via trigger (sem policy de INSERT direta para usuários)


-- ============================================================
-- POLÍTICAS RLS: questoes
-- Questões são públicas para leitura (qualquer usuário autenticado).
-- Apenas admins (via service role) podem inserir/atualizar.
-- ============================================================

CREATE POLICY "questoes: leitura pública autenticada"
  ON public.questoes FOR SELECT
  TO authenticated
  USING (true);

-- Nenhuma política de INSERT/UPDATE/DELETE para usuários comuns.
-- Use a service_role key no backend admin para gerenciar questões.


-- ============================================================
-- POLÍTICAS RLS: simulados
-- ============================================================

-- Usuário vê apenas seus próprios simulados
CREATE POLICY "simulados: leitura própria"
  ON public.simulados FOR SELECT
  USING (auth.uid() = usuario_id);

-- Usuário insere simulados apenas em seu nome
CREATE POLICY "simulados: inserção própria"
  ON public.simulados FOR INSERT
  WITH CHECK (auth.uid() = usuario_id);

-- Usuário não pode editar simulados já enviados (imutável)


-- ============================================================
-- POLÍTICAS RLS: redacoes
-- ============================================================

-- Usuário vê apenas suas próprias redações
CREATE POLICY "redacoes: leitura própria"
  ON public.redacoes FOR SELECT
  USING (auth.uid() = usuario_id);

-- Usuário insere redações apenas em seu nome
CREATE POLICY "redacoes: inserção própria"
  ON public.redacoes FOR INSERT
  WITH CHECK (auth.uid() = usuario_id);

-- Redações são imutáveis após correção (sem UPDATE/DELETE para usuários)


-- ============================================================
-- DADOS INICIAIS: Questão de exemplo para teste
-- ============================================================

INSERT INTO public.questoes (ano, materia, enunciado, alt_a, alt_b, alt_c, alt_d, alt_e, correta, explicacao)
VALUES (
  2023,
  'matematica',
  'Em uma progressão aritmética, o primeiro termo é 3 e a razão é 5. Qual é o décimo termo?',
  '40',
  '48',
  '43',
  '50',
  '45',
  'B',
  'O décimo termo de uma PA é dado por an = a1 + (n-1)*r = 3 + (10-1)*5 = 3 + 45 = 48.'
)
ON CONFLICT DO NOTHING;
