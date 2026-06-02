'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import './simulado.css';

// ============================================================
// Importação do banco de questões local
// ============================================================
import questoesData from '@/data/questoes.json';

// ============================================================
// Tipos
// ============================================================
type Alternativas = { A: string; B: string; C: string; D: string; E: string };
type LetraAlternativa = 'A' | 'B' | 'C' | 'D' | 'E';

interface Questao {
  id: string;
  ano: number;
  numero_prova: number;
  materia: string;
  area: string;
  assunto: string;
  enunciado: string;
  contexto: string;
  alternativas: Alternativas;
  correta: LetraAlternativa;
  explicacao: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type QuestaoRaw = Record<string, any>;

interface RespostaRegistrada {
  questao: Questao;
  resposta: LetraAlternativa | null;
  acertou: boolean;
}

type FaseSimulado = 'config' | 'questao' | 'resultado';

// ============================================================
// Constantes
// ============================================================
const AREAS = [
  {
    key: 'Matematica e suas Tecnologias',
    nome: 'Matemática',
    icone: '📐',
    desc: 'e suas Tecnologias',
  },
  {
    key: 'Linguagens Codigos e suas Tecnologias',
    nome: 'Linguagens',
    icone: '📚',
    desc: 'Códigos e suas Tecnologias',
  },
  {
    key: 'Ciencias Humanas e suas Tecnologias',
    nome: 'Humanas',
    icone: '🌍',
    desc: 'e suas Tecnologias',
  },
  {
    key: 'Ciencias da Natureza e suas Tecnologias',
    nome: 'Natureza',
    icone: '🔬',
    desc: 'e suas Tecnologias',
  },
];

const QTDS = [5, 10, 15, 20];

// ============================================================
// Helpers
// ============================================================
function embaralhar<T>(arr: T[]): T[] {
  const copia = [...arr];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function formatarTempo(segundos: number): string {
  const m = Math.floor(segundos / 60).toString().padStart(2, '0');
  const s = (segundos % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function calcularNota(acertos: number, total: number): number {
  // Escala simplificada 0-1000 (como o ENEM)
  return Math.round((acertos / total) * 1000);
}

// ============================================================
// Componente Principal
// ============================================================
export default function SimuladoPage() {
  const todasQuestoes = (questoesData.questoes as QuestaoRaw[]).map(
    (q): Questao => ({
      id: q.id as string,
      ano: q.ano as number,
      numero_prova: q.numero_prova as number,
      materia: q.materia as string,
      area: q.area as string,
      assunto: q.assunto as string,
      enunciado: q.enunciado as string,
      contexto: q.contexto as string,
      alternativas: q.alternativas as Alternativas,
      correta: q.correta as LetraAlternativa,
      explicacao: q.explicacao as string,
    })
  );

  // ---- Estado da configuração ----
  const [areaSelecionada, setAreaSelecionada] = useState<string>('');
  const [qtdQuestoes, setQtdQuestoes] = useState<number>(10);
  const [fase, setFase] = useState<FaseSimulado>('config');

  // ---- Estado do simulado ----
  const [questoes, setQuestoes] = useState<Questao[]>([]);
  const [indiceAtual, setIndiceAtual] = useState<number>(0);
  const [respostaSelecionada, setRespostaSelecionada] = useState<LetraAlternativa | null>(null);
  const [respondida, setRespondida] = useState<boolean>(false);
  const [respostas, setRespostas] = useState<RespostaRegistrada[]>([]);
  const [tempo, setTempo] = useState<number>(0);

  // ---- Timer ----
  useEffect(() => {
    if (fase !== 'questao') return;
    const interval = setInterval(() => setTempo((t) => t + 1), 1000);
    return () => clearInterval(interval);
  }, [fase]);

  // ---- Iniciar simulado ----
  const iniciarSimulado = useCallback(() => {
    const pool = areaSelecionada
      ? todasQuestoes.filter((q) => q.area === areaSelecionada)
      : todasQuestoes;

    const embaralhadas = embaralhar(pool).slice(0, qtdQuestoes);
    setQuestoes(embaralhadas);
    setIndiceAtual(0);
    setRespostaSelecionada(null);
    setRespondida(false);
    setRespostas([]);
    setTempo(0);
    setFase('questao');
  }, [areaSelecionada, qtdQuestoes, todasQuestoes]);

  // ---- Selecionar alternativa ----
  const selecionarAlternativa = (letra: LetraAlternativa) => {
    if (respondida) return;
    setRespostaSelecionada(letra);
  };

  // ---- Confirmar/Avançar ----
  const confirmarOuAvancar = () => {
    const questaoAtual = questoes[indiceAtual];

    if (!respondida) {
      // Confirmar resposta
      if (!respostaSelecionada) return;
      const acertou = respostaSelecionada === questaoAtual.correta;
      setRespostas((prev) => [
        ...prev,
        { questao: questaoAtual, resposta: respostaSelecionada, acertou },
      ]);
      setRespondida(true);
    } else {
      // Avançar para próxima
      if (indiceAtual + 1 >= questoes.length) {
        setFase('resultado');
      } else {
        setIndiceAtual((i) => i + 1);
        setRespostaSelecionada(null);
        setRespondida(false);
      }
    }
  };

  // ---- Reiniciar ----
  const reiniciar = () => {
    setFase('config');
    setAreaSelecionada('');
    setQtdQuestoes(10);
  };

  // Contar questões por área para exibir
  const contagemPorArea = (areaKey: string) =>
    todasQuestoes.filter((q) => q.area === areaKey).length;

  // ================================================================
  // RENDER: Configuração
  // ================================================================
  if (fase === 'config') {
    return (
      <div className="simulado-root">
        <div className="simulado-header">
          <Link href="/dashboard" className="simulado-back-btn">
            ← Dashboard
          </Link>
          <div className="simulado-logo">
            Aprova<span>ENEM</span>
          </div>
          <div style={{ width: 100 }} />
        </div>

        <div className="simulado-config-card">
          <div className="config-title">🎯 Novo Simulado</div>
          <div className="config-subtitle">
            Escolha a área de conhecimento e a quantidade de questões
          </div>

          {/* Seletor de área */}
          <div className="area-selector-grid">
            <div
              className={`area-option ${areaSelecionada === '' ? 'selected' : ''}`}
              onClick={() => setAreaSelecionada('')}
            >
              <span className="area-option-icon">🎲</span>
              <span className="area-option-name">Todas as Áreas</span>
              <span className="area-option-count">{todasQuestoes.length} questões</span>
            </div>

            {AREAS.map((area) => (
              <div
                key={area.key}
                className={`area-option ${areaSelecionada === area.key ? 'selected' : ''}`}
                onClick={() => setAreaSelecionada(area.key)}
              >
                <span className="area-option-icon">{area.icone}</span>
                <span className="area-option-name">{area.nome}</span>
                <span className="area-option-count">
                  {contagemPorArea(area.key)} questões
                </span>
              </div>
            ))}
          </div>

          {/* Quantidade de questões */}
          <div className="config-qtd-row">
            <span className="config-qtd-label">Número de questões:</span>
            <select
              className="config-qtd-select"
              value={qtdQuestoes}
              onChange={(e) => setQtdQuestoes(Number(e.target.value))}
            >
              {QTDS.map((q) => (
                <option key={q} value={q}>
                  {q} questões
                </option>
              ))}
            </select>
          </div>

          <button
            className="btn-iniciar"
            onClick={iniciarSimulado}
            disabled={
              areaSelecionada !== '' && contagemPorArea(areaSelecionada) === 0
            }
          >
            🚀 Iniciar Simulado
          </button>
        </div>
      </div>
    );
  }

  // ================================================================
  // RENDER: Questão
  // ================================================================
  if (fase === 'questao') {
    const questaoAtual = questoes[indiceAtual];
    const progresso = ((indiceAtual) / questoes.length) * 100;
    const ultimaQuestao = indiceAtual + 1 === questoes.length;

    return (
      <div className="simulado-root">
        <div className="simulado-header" style={{ maxWidth: 860, margin: '0 auto 2rem' }}>
          <button className="simulado-back-btn" onClick={reiniciar}>
            ← Sair
          </button>
          <div className="simulado-logo">
            Aprova<span>ENEM</span>
          </div>
          <div className="simulado-timer">
            ⏱ {formatarTempo(tempo)}
          </div>
        </div>

        <div className="questao-wrapper">
          {/* Barra de progresso */}
          <div className="progresso-bar-wrapper">
            <div className="progresso-info">
              <span>
                Questão <strong>{indiceAtual + 1}</strong> de{' '}
                <strong>{questoes.length}</strong>
              </span>
              <span>
                {respostas.filter((r) => r.acertou).length} acertos até agora
              </span>
            </div>
            <div className="progresso-track">
              <div
                className="progresso-fill"
                style={{ width: `${Math.max(progresso, 4)}%` }}
              />
            </div>
          </div>

          {/* Card da Questão */}
          <div className="questao-card" key={questaoAtual.id}>
            {/* Meta badges */}
            <div className="questao-meta">
              <span className="questao-badge badge-area">{questaoAtual.area}</span>
              <span className="questao-badge badge-ano">ENEM {questaoAtual.ano}</span>
              {questaoAtual.assunto && (
                <span className="questao-badge badge-assunto">{questaoAtual.assunto}</span>
              )}
            </div>

            {/* Contexto */}
            {questaoAtual.contexto && (
              <div className="questao-contexto">{questaoAtual.contexto}</div>
            )}

            {/* Enunciado */}
            <div className="questao-enunciado">{questaoAtual.enunciado}</div>

            {/* Alternativas */}
            <div className="alternativas-list">
              {(Object.entries(questaoAtual.alternativas) as [LetraAlternativa, string][]).map(
                ([letra, texto]) => {
                  let className = 'alternativa-btn';
                  if (respondida) {
                    if (letra === questaoAtual.correta) {
                      className += ' correta';
                    } else if (letra === respostaSelecionada && letra !== questaoAtual.correta) {
                      className += ' errada';
                    }
                  } else if (letra === respostaSelecionada) {
                    className += ' selecionada';
                  }

                  return (
                    <button
                      key={letra}
                      className={className}
                      onClick={() => selecionarAlternativa(letra)}
                      disabled={respondida}
                    >
                      <span className="alt-letra">{letra}</span>
                      <span className="alt-texto">{texto}</span>
                    </button>
                  );
                }
              )}
            </div>

            {/* Explicação (após responder) */}
            {respondida && (
              <div className="explicacao-box">
                <div className="explicacao-titulo">
                  {respostaSelecionada === questaoAtual.correta ? '✅' : '❌'}{' '}
                  {respostaSelecionada === questaoAtual.correta
                    ? 'Parabéns, você acertou!'
                    : `Resposta incorreta. A correta é a alternativa ${questaoAtual.correta}.`}
                </div>
                <div className="explicacao-texto">{questaoAtual.explicacao}</div>
              </div>
            )}
          </div>

          {/* Botões de navegação */}
          <div className="questao-nav">
            {!respondida && (
              <button className="btn-pular" onClick={() => {
                setRespostas((prev) => [
                  ...prev,
                  { questao: questaoAtual, resposta: null, acertou: false },
                ]);
                if (indiceAtual + 1 >= questoes.length) {
                  setFase('resultado');
                } else {
                  setIndiceAtual((i) => i + 1);
                  setRespostaSelecionada(null);
                  setRespondida(false);
                }
              }}>
                Pular questão
              </button>
            )}
            <button
              className="btn-proxima"
              onClick={confirmarOuAvancar}
              disabled={!respondida && !respostaSelecionada}
            >
              {!respondida
                ? 'Confirmar Resposta'
                : ultimaQuestao && respondida
                ? '🏁 Ver Resultado'
                : 'Próxima Questão →'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ================================================================
  // RENDER: Resultado
  // ================================================================
  const totalAcertos = respostas.filter((r) => r.acertou).length;
  const totalRespondidas = respostas.length;
  const pctAcerto = totalRespondidas > 0
    ? Math.round((totalAcertos / totalRespondidas) * 100)
    : 0;
  const notaFinal = calcularNota(totalAcertos, questoes.length);

  const emoji = pctAcerto >= 80 ? '🏆' : pctAcerto >= 60 ? '🎯' : pctAcerto >= 40 ? '📚' : '💪';
  const mensagem =
    pctAcerto >= 80
      ? 'Excelente! Continue assim!'
      : pctAcerto >= 60
      ? 'Bom trabalho! Você está no caminho certo.'
      : pctAcerto >= 40
      ? 'Continue estudando, você está evoluindo!'
      : 'Não desanime! Cada erro é uma oportunidade de aprender.';

  return (
    <div className="simulado-root">
      <div className="simulado-header" style={{ maxWidth: 860, margin: '0 auto 2rem' }}>
        <button className="simulado-back-btn" onClick={reiniciar}>
          ← Novo Simulado
        </button>
        <div className="simulado-logo">
          Aprova<span>ENEM</span>
        </div>
        <div className="simulado-timer">
          ⏱ {formatarTempo(tempo)}
        </div>
      </div>

      <div className="resultado-wrapper">
        {/* Hero do resultado */}
        <div className="resultado-hero">
          <span className="resultado-emoji">{emoji}</span>
          <div className="resultado-titulo">Simulado Concluído!</div>
          <div className="resultado-subtitulo">{mensagem}</div>

          <div className="resultado-nota-grande">{notaFinal}</div>
          <div className="resultado-nota-label">pontos (escala ENEM 0–1000)</div>

          <div className="resultado-stats-row">
            <div className="resultado-stat">
              <span className="resultado-stat-value" style={{ color: '#64dc82' }}>
                {totalAcertos}
              </span>
              <span className="resultado-stat-label">Acertos</span>
            </div>
            <div className="resultado-stat">
              <span className="resultado-stat-value" style={{ color: '#ff6b6b' }}>
                {totalRespondidas - totalAcertos}
              </span>
              <span className="resultado-stat-label">Erros</span>
            </div>
            <div className="resultado-stat">
              <span className="resultado-stat-value">{pctAcerto}%</span>
              <span className="resultado-stat-label">Aproveitamento</span>
            </div>
            <div className="resultado-stat">
              <span className="resultado-stat-value">{formatarTempo(tempo)}</span>
              <span className="resultado-stat-label">Tempo total</span>
            </div>
          </div>
        </div>

        {/* Gabarito comentado */}
        <div className="gabarito-section">
          <div className="gabarito-titulo">📋 Gabarito Comentado</div>

          {respostas.map((r, i) => (
            <div
              key={r.questao.id}
              className={`gabarito-item ${r.acertou ? 'acerto' : 'erro'}`}
            >
              <div className="gabarito-item-header">
                <span className="gabarito-status-icon">
                  {r.acertou ? '✅' : '❌'}
                </span>
                <div style={{ flex: 1 }}>
                  <div className="gabarito-item-num">
                    Questão {i + 1} • ENEM {r.questao.ano} • {r.questao.assunto}
                  </div>
                  <div className="gabarito-item-enunciado">
                    {r.questao.enunciado.length > 150
                      ? r.questao.enunciado.slice(0, 150) + '...'
                      : r.questao.enunciado}
                  </div>
                </div>
              </div>

              <div className="gabarito-resposta-row">
                {r.acertou ? (
                  <span className="resposta-pill pill-acertou">
                    ✓ Resposta correta: {r.questao.correta}
                  </span>
                ) : (
                  <>
                    {r.resposta && (
                      <span className="resposta-pill pill-sua">
                        Sua resposta: {r.resposta}
                      </span>
                    )}
                    {!r.resposta && (
                      <span className="resposta-pill pill-sua">Pulada</span>
                    )}
                    <span className="resposta-pill pill-correta">
                      Correta: {r.questao.correta}
                    </span>
                  </>
                )}
              </div>

              <div className="gabarito-explicacao">{r.questao.explicacao}</div>
            </div>
          ))}
        </div>

        {/* Ações */}
        <div className="resultado-actions">
          <button className="btn-refazer" onClick={reiniciar}>
            🔄 Novo Simulado
          </button>
          <Link href="/dashboard" className="btn-dashboard">
            🏠 Voltar ao Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
