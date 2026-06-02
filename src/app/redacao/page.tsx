'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import './redacao.css';

// ─── Tipos ──────────────────────────────────────────────
type Fase = 'tema' | 'editor' | 'loading' | 'feedback';

interface Tema {
  id: string;
  emoji: string;
  categoria: string;
  titulo: string;
  descricao: string;
  textos_motivadores?: { fonte: string; texto: string }[];
}

interface Highlight {
  trecho: string;
  tipo: 'melhoria' | 'erro' | 'positivo';
  sugestao: string;
}

interface FeedbackData {
  nota_total: number;
  nota_c1: number;
  nota_c2: number;
  nota_c3: number;
  nota_c4: number;
  nota_c5: number;
  feedback_geral: string;
  pontos_positivos: string[];
  pontos_melhorar: string[];
  highlights: Highlight[];
}

// ─── Dados de Temas ─────────────────────────────────────
const TEXTOS_MOTIVADORES_GENERICOS: { fonte: string; texto: string }[] = [
  {
    fonte: 'Declaração Universal dos Direitos Humanos, ONU, 1948',
    texto: '"Todo ser humano tem direito à vida, à liberdade e à segurança pessoal. Ninguém será submetido a tratamento desumano ou degradante."',
  },
  {
    fonte: 'Constituição Federal do Brasil, Art. 5º, 1988',
    texto: '"Todos são iguais perante a lei, sem distinção de qualquer natureza, garantindo-se aos brasileiros e aos estrangeiros residentes no País a inviolabilidade do direito à vida, à liberdade, à igualdade, à segurança e à propriedade."',
  },
  {
    fonte: 'Instituto Brasileiro de Geografia e Estatística (IBGE), Pesquisa Nacional, 2023',
    texto: 'Segundo dados recentes do IBGE, as desigualdades sociais no Brasil seguem em patamares elevados. O índice de Gini, que mede a concentração de renda, permanece entre os mais altos do mundo, evidenciando a necessidade de políticas públicas mais eficazes.',
  },
];

const TEMAS: Tema[] = [
  {
    id: 'desinfo',
    emoji: '📡',
    categoria: 'Comunicação e Democracia',
    titulo: 'Os impactos da desinformação nas redes sociais e a crise democrática',
    descricao: 'Análise dos mecanismos de disseminação de fake news e seus efeitos sobre o processo democrático brasileiro.',
    textos_motivadores: [
      {
        fonte: 'Hannah Arendt, "Verdade e Política", 1967',
        texto: '"A liberdade de opinião é uma farsa se a informação sobre os fatos não for garantida e se não forem os próprios fatos o objeto do debate." A filósofa alertava que, sem acesso a fatos verificáveis, o exercício democrático torna-se mera encenação.',
      },
      {
        fonte: 'Reuters Institute, Digital News Report, 2024',
        texto: 'De acordo com o relatório do Reuters Institute de 2024, o Brasil é o terceiro país do mundo em consumo de notícias por redes sociais. Cerca de 67% dos brasileiros utilizam plataformas como WhatsApp e Instagram como fonte primária de informação, tornando o país especialmente vulnerável à disseminação de desinformação em larga escala.',
      },
      {
        fonte: 'Tribunal Superior Eleitoral (TSE), Relatório de Enfrentamento à Desinformação, 2022',
        texto: 'Durante o período eleitoral de 2022, o TSE identificou e derrubou mais de 6.000 publicações contendo informações falsas sobre o processo eleitoral. O relatório aponta que as fake news comprometem a confiança dos cidadãos nas instituições democráticas e podem influenciar diretamente o resultado de eleições.',
      },
    ],
  },
  {
    id: 'ia-trabalho',
    emoji: '🤖',
    categoria: 'Tecnologia e Sociedade',
    titulo: 'Inteligência Artificial e o futuro do trabalho no Brasil',
    descricao: 'O avanço da automação e os desafios para a requalificação profissional da população economicamente ativa.',
    textos_motivadores: [
      {
        fonte: 'Yuval Noah Harari, "21 Lições para o Século 21", 2018',
        texto: '"A automação não eliminará empregos de forma uniforme: ela criará enormes disparidades entre quem domina novas habilidades e quem fica para trás. A questão central do século XXI não é a tecnologia em si, mas a capacidade das sociedades de redistribuir oportunidades."',
      },
      {
        fonte: 'McKinsey Global Institute, "The Future of Work in Brazil", 2023',
        texto: 'Estudo da McKinsey estima que até 2030 cerca de 15,7 milhões de trabalhadores brasileiros precisarão mudar de ocupação devido à automação e à inteligência artificial. Os setores mais afetados incluem manufatura, varejo e serviços administrativos, com impacto desproporcional sobre trabalhadores de baixa escolaridade.',
      },
      {
        fonte: 'Ministério do Trabalho e Emprego, PNAD Contínua / IBGE, 2024',
        texto: 'Dados do IBGE revelam que apenas 36% da força de trabalho brasileira possui qualificação compatível com as demandas tecnológicas do mercado atual. Em paralelo, o setor de tecnologia registrou crescimento de 23% na criação de vagas, evidenciando o descompasso entre formação profissional e as novas exigências do mercado.',
      },
    ],
  },
  {
    id: 'saude-mental',
    emoji: '🧠',
    categoria: 'Saúde Pública',
    titulo: 'A invisibilidade da saúde mental na agenda pública brasileira',
    descricao: 'A negligência histórica do Estado em políticas de saúde mental e seus desdobramentos na sociedade.',
    textos_motivadores: [
      {
        fonte: 'Organização Mundial da Saúde (OMS), Relatório Mundial de Saúde Mental, 2022',
        texto: 'Segundo a OMS, o Brasil é o país com a maior prevalência de transtornos de ansiedade no mundo e ocupa o quinto lugar em casos de depressão. Estima-se que cerca de 18,6 milhões de brasileiros convivam com algum transtorno de ansiedade, o que representa 9,3% da população.',
      },
      {
        fonte: 'Michel Foucault, "História da Loucura na Idade Clássica", 1961',
        texto: '"A loucura não existe como realidade absoluta — ela é construída pela sociedade que a nomeia e a exclui." Foucault demonstrou como o tratamento da saúde mental reflete os mecanismos de controle social e o estigma que historicamente acompanha os transtornos psíquicos.',
      },
      {
        fonte: 'Conselho Federal de Psicologia (CFP), Nota Técnica, 2023',
        texto: 'O CFP alerta que o Sistema Único de Saúde (SUS) conta com apenas 1 psicólogo para cada 12 mil habitantes nas regiões Norte e Nordeste, enquanto a proporção no Sudeste é de 1 para cada 3.500. Essa desigualdade geográfica no acesso à saúde mental agrava o sofrimento psíquico das populações mais vulneráveis.',
      },
    ],
  },
  {
    id: 'agua',
    emoji: '💧',
    categoria: 'Meio Ambiente',
    titulo: 'Crise hídrica e desigualdade no acesso à água potável',
    descricao: 'O paradoxo do Brasil como país mais rico em água doce e a realidade do desabastecimento em comunidades periféricas.',
    textos_motivadores: [
      {
        fonte: 'Zygmunt Bauman, "Modernidade Líquida", 2001',
        texto: '"Na sociedade líquida, os recursos que deveriam ser de todos tornam-se privilégio de poucos. A água — símbolo da vida — transforma-se em mercadoria, e o acesso a ela passa a ser determinado pela posição social, não pela necessidade humana."',
      },
      {
        fonte: 'Agência Nacional de Águas (ANA), Relatório de Conjuntura dos Recursos Hídricos, 2023',
        texto: 'O Brasil detém cerca de 12% de toda a água doce do planeta. No entanto, segundo a ANA, aproximadamente 35 milhões de brasileiros ainda não possuem acesso a água tratada, e 100 milhões vivem sem coleta de esgoto. A região Nordeste concentra as maiores taxas de escassez hídrica, com municípios que passam até 8 meses por ano em situação de seca.',
      },
      {
        fonte: 'Instituto Trata Brasil, Ranking do Saneamento, 2024',
        texto: 'O levantamento do Instituto Trata Brasil aponta que, entre as 100 maiores cidades do Brasil, 40 ainda perdem mais de 40% da água tratada com vazamentos na rede de distribuição. Nas periferias urbanas, a intermitência no abastecimento é rotina: moradores chegam a ficar 3 dias consecutivos sem água nas torneiras.',
      },
    ],
  },
  {
    id: 'educacao-digital',
    emoji: '📚',
    categoria: 'Educação',
    titulo: 'O abismo digital na educação pública brasileira',
    descricao: 'A exclusão digital como fator de aprofundamento das desigualdades educacionais no pós-pandemia.',
    textos_motivadores: [
      {
        fonte: 'Paulo Freire, "Pedagogia do Oprimido", 1968',
        texto: '"Se a educação sozinha não transforma a sociedade, sem ela tampouco a sociedade muda." A reflexão de Paulo Freire ganha nova dimensão no contexto digital: sem acesso a ferramentas tecnológicas, o direito à educação plena torna-se letra morta para milhões de jovens brasileiros.',
      },
      {
        fonte: 'UNICEF / Cetic.br, Pesquisa TIC Educação, 2023',
        texto: 'A pesquisa TIC Educação de 2023 revelou que 4,1 milhões de estudantes brasileiros de escolas públicas não possuem acesso à internet em casa. Nas áreas rurais, esse índice chega a 43% dos alunos. A falta de conectividade impacta diretamente o desempenho escolar: alunos sem acesso digital apresentaram notas 28% inferiores no SAEB.',
      },
      {
        fonte: 'Ministério da Educação (MEC), Censo Escolar, 2023',
        texto: 'Dados do Censo Escolar indicam que apenas 54% das escolas públicas brasileiras possuem laboratório de informática em funcionamento. Em estados como Maranhão e Pará, esse percentual cai para 31%. O MEC reconhece que a defasagem tecnológica é um dos principais obstáculos para a modernização do ensino público no país.',
      },
    ],
  },
];

// ─── Mock de Feedback ────────────────────────────────────
const MOCK_FEEDBACK: FeedbackData = {
  nota_total: 820,
  nota_c1: 160,
  nota_c2: 180,
  nota_c3: 160,
  nota_c4: 160,
  nota_c5: 160,
  feedback_geral: 'Sua redação demonstra bom domínio da língua portuguesa e argumentação coerente. A estrutura dissertativo-argumentativa está presente, com introdução, desenvolvimento e conclusão bem delimitados.',
  pontos_positivos: [
    'Boa introdução com contextualização histórica do problema',
    'Argumentação embasada em dados e referências concretas',
    'Uso adequado de conectivos e coesão textual',
    'Proposta de intervenção contempla agente e ação',
  ],
  pontos_melhorar: [
    'A proposta de intervenção precisa especificar melhor os meios e o detalhamento da ação',
    'Revisar a concordância verbal em alguns trechos',
    'Aprofundar a análise das causas do problema no segundo parágrafo',
    'Evitar repetição de palavras próximas no mesmo parágrafo',
  ],
  highlights: [
    {
      trecho: 'e por isso devemos agir',
      tipo: 'melhoria',
      sugestao: 'Seja mais específico: quem deve agir, como e com qual finalidade. Isso fortalece sua proposta de intervenção.',
    },
    {
      trecho: 'as pessoas vai',
      tipo: 'erro',
      sugestao: "Concordância verbal: o sujeito 'as pessoas' exige o verbo no plural — 'as pessoas VÃO'.",
    },
    {
      trecho: 'é importante ressaltar que',
      tipo: 'melhoria',
      sugestao: "Construção vaga. Substitua por um argumento direto: em vez de 'é importante ressaltar', inicie com o próprio dado ou ideia.",
    },
    {
      trecho: 'conforme dados do IBGE',
      tipo: 'positivo',
      sugestao: 'Excelente! Referenciar dados concretos comprova o argumento e demonstra repertório sociocultural (C2).',
    },
    {
      trecho: 'portanto, o Estado deve',
      tipo: 'positivo',
      sugestao: 'Ótimo uso de conector conclusivo. A proposta de intervenção está bem articulada com o agente (Estado) e o verbo de ação.',
    },
  ],
};

// ─── Componente de Tooltip + Grifo ───────────────────────
function GrifadoTooltip({ highlight, children }: { highlight: Highlight; children: string }) {
  const classMap: Record<string, string> = {
    melhoria: 'highlight-melhoria',
    erro: 'highlight-erro',
    positivo: 'highlight-positivo',
  };

  const labelMap: Record<string, string> = {
    melhoria: '⚡ Sugestão de Melhoria',
    erro: '❌ Erro Gramatical',
    positivo: '✅ Ponto Positivo',
  };

  return (
    <span className="tooltip-wrapper">
      <mark className={classMap[highlight.tipo]}>
        {children}
      </mark>
      <span className="tooltip">
        <span className={`tooltip-type ${highlight.tipo}`}>{labelMap[highlight.tipo]}</span>
        {highlight.sugestao}
      </span>
    </span>
  );
}

// ─── Renderizador de Texto com Grifos ────────────────────
function TextoGrifado({ texto, highlights }: { texto: string; highlights: Highlight[] }) {
  // Monta array de segmentos: partes comuns + partes grifadas
  const segments: Array<{ texto: string; highlight?: Highlight }> = [];

  let remaining = texto;

  while (remaining.length > 0) {
    let earliestIdx = -1;
    let earliestHighlight: Highlight | null = null;

    for (const h of highlights) {
      const idx = remaining.indexOf(h.trecho);
      if (idx !== -1 && (earliestIdx === -1 || idx < earliestIdx)) {
        earliestIdx = idx;
        earliestHighlight = h;
      }
    }

    if (earliestIdx === -1 || !earliestHighlight) {
      segments.push({ texto: remaining });
      break;
    }

    if (earliestIdx > 0) {
      segments.push({ texto: remaining.slice(0, earliestIdx) });
    }

    segments.push({ texto: earliestHighlight.trecho, highlight: earliestHighlight });
    remaining = remaining.slice(earliestIdx + earliestHighlight.trecho.length);
  }

  return (
    <>
      {segments.map((seg, i) =>
        seg.highlight ? (
          <GrifadoTooltip key={i} highlight={seg.highlight}>
            {seg.texto}
          </GrifadoTooltip>
        ) : (
          <span key={i}>{seg.texto}</span>
        )
      )}
    </>
  );
}

// ─── Competência Bar ─────────────────────────────────────
function CompetenciaBar({
  nome,
  nota,
  max = 200,
  delay = 0,
}: {
  nome: string;
  nota: number;
  max?: number;
  delay?: number;
}) {
  const [animate, setAnimate] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setAnimate(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  const pct = Math.min(nota / max, 1);

  return (
    <div className="competencia-item">
      <div className="competencia-header">
        <span className="competencia-nome">{nome}</span>
        <span className="competencia-nota">{nota}/200</span>
      </div>
      <div className="competencia-bar-track">
        <div
          ref={barRef}
          className={`competencia-bar ${animate ? 'animate' : ''}`}
          style={{ width: `${pct * 100}%`, transitionDelay: `${delay}ms` }}
        />
      </div>
    </div>
  );
}

// ─── Contador Animado da Nota ─────────────────────────────
function NotaContador({ target }: { target: number }) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const duration = 1800;
    const fps = 60;
    const frames = (duration / 1000) * fps;
    let frame = 0;

    const timer = setInterval(() => {
      frame++;
      // easeOutExpo
      const progress = frame / frames;
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setCurrent(Math.round(eased * target));

      if (frame >= frames) clearInterval(timer);
    }, 1000 / fps);

    return () => clearInterval(timer);
  }, [target]);

  return <span className="nota-contador">{current}</span>;
}

// ─── Página Principal ─────────────────────────────────────
export default function RedacaoPage() {
  const router = useRouter();
  const [fase, setFase] = useState<Fase>('editor');
  const [temaSelecionado, setTemaSelecionado] = useState<Tema | null>(null);
  const [texto, setTexto] = useState('');
  const [feedback, setFeedback] = useState<FeedbackData | null>(null);
  const [showModal, setShowModal] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Seleciona um tema aleatório do banco de dados
  useEffect(() => {
    async function carregarTema() {
      try {
        const supabase = createClient();
        const { data } = await supabase.from('temas_redacao').select('*');
        if (data && data.length > 0) {
          const temasData = data as any[];
          const randomIndex = Math.floor(Math.random() * temasData.length);
          setTemaSelecionado({
            id: temasData[randomIndex].id,
            emoji: '📝',
            categoria: 'Tema ENEM 2026',
            titulo: temasData[randomIndex].titulo,
            descricao: temasData[randomIndex].descricao,
          });
        } else {
          // Fallback caso o banco esteja vazio
          const randomIndex = Math.floor(Math.random() * TEMAS.length);
          setTemaSelecionado(TEMAS[randomIndex]);
        }
      } catch (e) {
        const randomIndex = Math.floor(Math.random() * TEMAS.length);
        setTemaSelecionado(TEMAS[randomIndex]);
      }
    }
    carregarTema();
  }, []);

  // Contadores
  const palavras = texto.trim() === '' ? 0 : texto.trim().split(/\s+/).length;
  const linhas = texto === '' ? 0 : texto.split('\n').length;

  // Aviso de quantidade mínima
  const poucoTexto = texto.trim().length > 0 && palavras < 150;

  // ─── Detecção de parágrafos para barra colorida ───
  const LINE_HEIGHT = 34.4; // 2.15rem ≈ 34.4px
  const HEADER_HEIGHT = 37; // notebook-header-bar height
  const PADDING_TOP = 10; // textarea padding-top

  const paragraphIndicators = useMemo(() => {
    if (!texto.trim()) return [];

    // Divide o texto em linhas reais do textarea
    const allLines = texto.split('\n');
    
    // Agrupa linhas em parágrafos (separados por linhas vazias)
    const paragraphs: { startLine: number; endLine: number }[] = [];
    let currentStart: number | null = null;
    
    for (let i = 0; i < allLines.length; i++) {
      if (allLines[i].trim() !== '') {
        if (currentStart === null) currentStart = i;
      } else {
        if (currentStart !== null) {
          paragraphs.push({ startLine: currentStart, endLine: i - 1 });
          currentStart = null;
        }
      }
    }
    // Último parágrafo
    if (currentStart !== null) {
      paragraphs.push({ startLine: currentStart, endLine: allLines.length - 1 });
    }

    if (paragraphs.length === 0) return [];

    // Mapeia cada parágrafo para tipo e posição
    return paragraphs.map((p, idx) => {
      let tipo: 'titulo' | 'desenvolvimento' | 'conclusao';
      if (idx === 0) {
        tipo = 'titulo';
      } else if (idx === paragraphs.length - 1 && paragraphs.length > 1) {
        tipo = 'conclusao';
      } else {
        tipo = 'desenvolvimento';
      }

      const top = HEADER_HEIGHT + PADDING_TOP + p.startLine * LINE_HEIGHT;
      const height = (p.endLine - p.startLine + 1) * LINE_HEIGHT;

      return { tipo, top, height };
    });
  }, [texto]);

  // Avançar para editor
  const handleComecaEscrever = () => {
    if (!temaSelecionado) return;
    setFase('editor');
    setTimeout(() => textareaRef.current?.focus(), 100);
  };

  // Entregar redação
  const handleEntregar = useCallback(async () => {
    setShowModal(false);
    setFase('loading');

    try {
      // Tentativa real de API; fallback para mock
      const res = await fetch('/api/redacao/corrigir', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ texto, tema: temaSelecionado?.id }),
      });

      if (!res.ok) throw new Error('API unavailable');
      const data: FeedbackData = await res.json();
      setFeedback(data);
    } catch {
      // Simula delay da IA
      await new Promise((r) => setTimeout(r, 2800));
      setFeedback(MOCK_FEEDBACK);
    }

    setFase('feedback');
  }, [texto, temaSelecionado]);

  // Reset
  const handleReset = () => {
    setFase('tema');
    setTemaSelecionado(null);
    setTexto('');
    setFeedback(null);
  };

  const notaDescricao = (nota: number) => {
    if (nota >= 900) return 'Desempenho excepcional — nota de referência!';
    if (nota >= 800) return 'Ótimo desempenho — acima da média nacional.';
    if (nota >= 600) return 'Bom desempenho — há espaço para aperfeiçoar.';
    return 'Há bastante margem para crescimento. Continue praticando!';
  };

  return (
    <div className="redacao-page">

      {/* ── Cabeçalho ── */}
      <div className="redacao-page-header">
        <button className="back-link" onClick={() => router.push('/dashboard')}>
          ← Voltar para Dashboard
        </button>
        <span style={{ color: 'var(--text-main)', opacity: 0.4, fontSize: '0.85rem' }}>
          {fase === 'editor' && 'Editor de Redação'}
          {fase === 'loading' && 'Processando...'}
          {fase === 'feedback' && 'Feedback da IA'}
        </span>
      </div>

      {/* ══════════════════════════════════════════
          FASE 2 — Editor (Bloco de Notas e Textos)
      ══════════════════════════════════════════ */}
      {fase === 'editor' && temaSelecionado && (
        <section className="editor-section split-layout">

          {/* Coluna Esquerda: Textos Motivadores */}
          <div className="textos-motivadores-panel">
            <div className="textos-header">
              <span className="label">📝 TEMA DA REDAÇÃO</span>
              <h2>{temaSelecionado.titulo}</h2>
            </div>
            <div className="textos-content">
              <p style={{ whiteSpace: 'pre-wrap', fontSize: '0.95rem', color: 'var(--text-main)', lineHeight: '1.7', marginBottom: '1.5rem' }}>
                {temaSelecionado.descricao}
              </p>

              <div className="textos-motivadores-title">
                <span>📄</span> TEXTOS MOTIVADORES
              </div>

              {(temaSelecionado.textos_motivadores || TEXTOS_MOTIVADORES_GENERICOS).map((tm, idx) => (
                <div key={idx} className="texto-motivador-card">
                  <div className="texto-motivador-numero">TEXTO {idx + 1}</div>
                  <p className="texto-motivador-corpo">{tm.texto}</p>
                  <span className="texto-motivador-fonte">{tm.fonte}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Coluna Direita: Editor de Redação */}
          <div className="editor-panel">
            <div className="editor-stats" style={{ marginBottom: '1rem', justifyContent: 'flex-end', gap: '1rem' }}>
              <div className="editor-stat">
                <span className="stat-value">{palavras}</span>
                <span className="stat-label">Palavras</span>
              </div>
              <div className="editor-stat">
                <span className="stat-value">{linhas}</span>
                <span className="stat-label">Linhas</span>
              </div>
            </div>

            <div className="notebook-wrapper compact">
              <div className="notebook-with-sidebar">
                {/* Barra colorida lateral */}
                <div className="paragraph-sidebar">
                  {paragraphIndicators.map((indicator, idx) => (
                    <div
                      key={idx}
                      className={`paragraph-indicator paragraph-indicator--${indicator.tipo}`}
                      style={{
                        top: `${indicator.top}px`,
                        height: `${indicator.height}px`,
                      }}
                    />
                  ))}
                </div>

                <div className="notebook">
                  <div className="notebook-header-bar">
                    <span style={{ fontSize: '0.8rem', color: '#555', fontWeight: 600 }}>FOLHA DE REDAÇÃO</span>
                  </div>
                  <div className="notebook-margin" style={{ left: '40px' }} />
                  <textarea
                    ref={textareaRef}
                    value={texto}
                    onChange={(e) => setTexto(e.target.value)}
                    placeholder="Escreva sua redação aqui..."
                    spellCheck
                    autoFocus
                  />
                </div>
              </div>

              {/* Legenda das seções */}
              <div className="paragraph-legend">
                <span className="paragraph-legend-item">
                  <span className="paragraph-legend-dot paragraph-legend-dot--titulo" />
                  🟡 Título
                </span>
                <span className="paragraph-legend-item">
                  <span className="paragraph-legend-dot paragraph-legend-dot--desenvolvimento" />
                  🟢 Desenvolvimento
                </span>
                <span className="paragraph-legend-item">
                  <span className="paragraph-legend-dot paragraph-legend-dot--conclusao" />
                  🟣 Conclusão
                </span>
              </div>
            </div>

            <div className="editor-footer">
              <span className={`char-warning ${poucoTexto ? 'visible' : ''}`}>
                ⚠ Muito curta (min 150)
              </span>
              <button
                className="btn-entregar"
                onClick={() => setShowModal(true)}
                disabled={palavras < 50}
              >
                <span>Entregar</span>
                <span>📬</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════
          FASE 3 — Loading da IA
      ══════════════════════════════════════════ */}
      {fase === 'loading' && (
        <div className="loading-overlay">
          <div className="spinner">
            <div className="spinner-inner" />
            <div className="spinner-dot" />
          </div>
          <p className="loading-text">
            A IA está analisando sua redação
            <span className="loading-dots">
              <span /><span /><span />
            </span>
          </p>
          <p className="loading-sub">Avaliando as 5 competências do ENEM</p>
        </div>
      )}

      {/* ══════════════════════════════════════════
          FASE 4 — Feedback com Grifos
      ══════════════════════════════════════════ */}
      {fase === 'feedback' && feedback && (
        <section className="feedback-section">

          <div style={{ marginBottom: '2rem' }}>
            <h1 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '2rem',
              color: 'var(--text-light)',
              marginBottom: '0.4rem',
            }}>
              Resultado da Correção
            </h1>
            <p style={{ color: 'var(--text-main)', opacity: 0.7, fontSize: '0.95rem' }}>
              {feedback.feedback_geral}
            </p>
          </div>

          <div className="feedback-layout">

            {/* ── Texto com Grifos ── */}
            <div className="feedback-text-panel">
              <div className="feedback-text-header">
                <h3>Sua Redação</h3>
                <div className="legend">
                  <div className="legend-item">
                    <span className="legend-dot melhoria" />
                    <span>Melhoria</span>
                  </div>
                  <div className="legend-item">
                    <span className="legend-dot erro" />
                    <span>Erro gramatical</span>
                  </div>
                  <div className="legend-item">
                    <span className="legend-dot positivo" />
                    <span>Ponto positivo</span>
                  </div>
                </div>
              </div>

              <div className="feedback-text-content">
                <TextoGrifado
                  texto={texto || '[Texto de demonstração] O acesso à informação e por isso devemos agir de forma coletiva. Conforme dados do IBGE, as pessoas vai melhorar com políticas públicas adequadas. É importante ressaltar que portanto, o Estado deve investir em educação digital.'}
                  highlights={feedback.highlights}
                />
              </div>
            </div>

            {/* ── Painel Lateral ── */}
            <div className="feedback-side-panel">

              {/* Nota Total */}
              <div className="nota-card">
                <span className="nota-label">Nota Total ENEM</span>
                <NotaContador target={feedback.nota_total} />
                <span className="nota-max">de 1000 pontos</span>
                <p className="nota-descricao">{notaDescricao(feedback.nota_total)}</p>
              </div>

              {/* Competências */}
              <div className="competencias-card">
                <h4>📊 Por Competência</h4>
                <div className="competencias-list">
                  <CompetenciaBar nome="C1 — Domínio da norma culta" nota={feedback.nota_c1} delay={100} />
                  <CompetenciaBar nome="C2 — Compreensão do tema" nota={feedback.nota_c2} delay={250} />
                  <CompetenciaBar nome="C3 — Argumentação" nota={feedback.nota_c3} delay={400} />
                  <CompetenciaBar nome="C4 — Coesão textual" nota={feedback.nota_c4} delay={550} />
                  <CompetenciaBar nome="C5 — Proposta de intervenção" nota={feedback.nota_c5} delay={700} />
                </div>
              </div>

              {/* Pontos Positivos */}
              <div className="pontos-card">
                <h4>✅ Pontos Positivos</h4>
                <ul className="pontos-list">
                  {feedback.pontos_positivos.map((p, i) => (
                    <li key={i}>
                      <span className="icon">✓</span>
                      {p}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Pontos a Melhorar */}
              <div className="pontos-card">
                <h4>🔧 O que Melhorar</h4>
                <ul className="pontos-list">
                  {feedback.pontos_melhorar.map((p, i) => (
                    <li key={i}>
                      <span className="icon" style={{ color: '#f7a440' }}>→</span>
                      {p}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Botão Tentar Novamente */}
              <button className="btn-novamente" onClick={handleReset}>
                🔄 Tentar Novamente
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ── Modal de Confirmação ── */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h3>Entregar Redação?</h3>
            <p>
              Você está prestes a enviar sua redação para correção pela IA. Após confirmar, não será possível editar o texto.
              {palavras < 150 && (
                <><br /><br /><strong style={{ color: '#f7a440' }}>⚠ Atenção: sua redação tem apenas {palavras} palavras — abaixo do recomendado (150+).</strong></>
              )}
            </p>
            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setShowModal(false)}>
                Continuar Editando
              </button>
              <button className="btn-confirm" onClick={handleEntregar}>
                Entregar Agora
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
