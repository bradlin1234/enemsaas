-- ============================================================
-- AprovaENEM - Seed de Temas de Redação (ENEM 2026)
-- Tabela: temas_redacao
-- ============================================================

CREATE TABLE IF NOT EXISTS public.temas_redacao (
  id TEXT PRIMARY KEY,
  ano INTEGER,
  titulo TEXT NOT NULL,
  descricao TEXT NOT NULL,
  ativo BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO public.temas_redacao (id, ano, titulo, descricao, ativo) VALUES
('tema_001', 2026, 'O impacto da Inteligência Artificial no mercado de trabalho brasileiro', 'A IA é o tema tecnológico mais debatido de 2024-2026. O ENEM tende a abordar tecnologia pelo viés social, especialmente quando há impacto sobre desigualdades. A automação e a substituição de postos de trabalho por IA é uma preocupação crescente no Brasil.', true),
('tema_002', 2026, 'Desafios para a saúde mental dos jovens na era digital', 'A saúde mental já foi tema em 2020 (estigma das doenças mentais). O recorte de 2026 provavelmente focaria nos jovens e nas redes sociais, combinando os temas de saúde mental e tecnologia — ambos altamente relevantes. Jonathan Haidt publicou ''A Geração Ansiosa'' em 2024, gerando debate global.', true),
('tema_003', 2026, 'A crise climática e as populações vulneráveis no Brasil', 'As enchentes no Rio Grande do Sul (2024), secas na Amazônia e incêndios tornaram o tema urgente. O ENEM frequentemente retorna a temas ambientais com novos recortes. A combinação entre mudanças climáticas e justiça social (quem sofre mais as consequências) é característica dos temas ENEM.', true),
('tema_004', 2026, 'Desafios para a inclusão da pessoa com deficiência no mercado de trabalho brasileiro', 'A Lei de Cotas (8.213/91) completou mais de 30 anos, mas a inclusão efetiva ainda é um desafio. O ENEM ainda não abordou especificamente a PcD no mercado de trabalho. A Convenção dos Direitos das Pessoas com Deficiência (ratificada em 2008 como emenda constitucional) é um dispositivo relevante.', true),
('tema_005', 2026, 'O papel da desinformação (fake news) na erosão da democracia brasileira', 'As eleições de 2022 mostraram o potencial destrutivo da desinformação sobre o processo democrático. O tema articula tecnologia, política e democracia — combinação típica dos temas ENEM. A aprovação do PL das Fake News seria referência relevante.', true),
('tema_006', 2026, 'Desafios para a segurança alimentar no Brasil contemporâneo', 'O Brasil voltou ao Mapa da Fome da ONU em 2022, um retrocesso histórico. Paradoxalmente, é um dos maiores exportadores de alimentos do mundo. Essa contradição é característica dos temas ENEM. O tema nunca foi abordado diretamente no exame.', true),
('tema_007', 2026, 'A precarização do trabalho na era das plataformas digitais (uberização)', 'A chamada ''uberização'' do trabalho — em que aplicativos substituem relações trabalhistas formais — afeta milhões de brasileiros. A aprovação ou rejeição da regulamentação dos aplicativos de transporte é um debate em curso. O tema nunca foi abordado diretamente no ENEM.', true),
('tema_008', 2026, 'O acesso à saúde como direito fundamental: desafios do SUS no Brasil', 'O SUS nunca foi tema direto do ENEM, mas é um sistema de saúde universalmente reconhecido no mundo e permanentemente subfinanciado no Brasil. A pandemia de COVID-19 expôs suas fragilidades e seus pontos fortes. A Emenda Constitucional 95 (teto de gastos) impactou diretamente o financiamento da saúde.', true),
('tema_009', 2026, 'Desafios para a educação básica pública de qualidade no Brasil', 'O ENEM raramente aborda educação diretamente, mas o tema é central na pauta nacional. O IDEB estagnado, o abandono escolar, a pandemia e seus efeitos de aprendizagem perdida tornam o tema urgente. Pode ser combinado com desigualdades regionais ou impacto tecnológico.', true),
('tema_010', 2026, 'A solidão como problema de saúde pública na sociedade contemporânea', 'Em 2023, a OMS declarou a solidão uma ''epidemia global''. O isolamento social pós-pandemia e o paradoxo da hiperconexão digital (estar sempre conectado mas cada vez mais só) é um tema emergente que conecta saúde mental, tecnologia e laços sociais. Ainda não foi abordado no ENEM.', true)
ON CONFLICT (id) DO UPDATE SET
  titulo = EXCLUDED.titulo,
  descricao = EXCLUDED.descricao,
  ativo = EXCLUDED.ativo;
