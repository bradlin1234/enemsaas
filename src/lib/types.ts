/**
 * src/lib/types.ts
 *
 * Interfaces TypeScript centralizadas para todas as entidades
 * do sistema AprovaENEM. Mantidas aqui para garantir consistência
 * entre as API routes, componentes e o banco de dados Supabase.
 */

// ============================================================
// PERFIL DO USUÁRIO
// ============================================================

/** Status possíveis de assinatura do usuário */
export type StatusAssinatura = 'gratuito' | 'premium' | 'cancelado' | 'expirado'

/** Perfil estendido do usuário, complementando o auth.users do Supabase */
export interface Profile {
  id: string                        // UUID do usuário (mesmo do auth.users)
  email: string                     // Email do usuário
  nome: string                      // Nome completo
  status_assinatura: StatusAssinatura
  data_expiracao: string | null     // ISO 8601 date string
  created_at: string                // ISO 8601 datetime
}

// ============================================================
// QUESTÕES DO ENEM
// ============================================================

/** Alternativas possíveis de uma questão */
export type Alternativa = 'A' | 'B' | 'C' | 'D' | 'E'

/** Matérias disponíveis no ENEM */
export type Materia =
  | 'matematica'
  | 'portugues'
  | 'historia'
  | 'geografia'
  | 'biologia'
  | 'quimica'
  | 'fisica'
  | 'ingles'
  | 'espanhol'
  | 'artes'
  | 'educacao_fisica'
  | 'filosofia'
  | 'sociologia'

/** Questão do banco de questões ENEM */
export interface Questao {
  id: string
  ano: number                       // Ano da prova (ex: 2023)
  materia: Materia
  enunciado: string                 // Texto completo do enunciado
  imagem_url: string | null        // URL da imagem, se houver
  alt_a: string                    // Texto da alternativa A
  alt_b: string                    // Texto da alternativa B
  alt_c: string                    // Texto da alternativa C
  alt_d: string                    // Texto da alternativa D
  alt_e: string                    // Texto da alternativa E
  correta: Alternativa             // Gabarito oficial
  explicacao: string | null        // Explicação da resposta correta
  created_at: string
}

/** Questão sem gabarito (para exibição ao aluno durante simulado) */
export type QuestaoPublica = Omit<Questao, 'correta' | 'explicacao'>

// ============================================================
// SIMULADOS
// ============================================================

/** Mapa de respostas do aluno: { questao_id: alternativa_escolhida } */
export type RespostasSimulado = Record<string, Alternativa>

/** Simulado realizado pelo usuário */
export interface Simulado {
  id: string
  usuario_id: string               // FK para auth.users
  data: string                     // ISO 8601 date (dia de realização)
  questoes_ids: string[]           // Array de IDs das questões
  respostas: RespostasSimulado     // Respostas dadas pelo usuário
  acertos: number                  // Quantidade de acertos
  total: number                    // Total de questões
  created_at: string
}

/** Resultado de um simulado recém-submetido */
export interface ResultadoSimulado {
  simulado_id: string
  acertos: number
  total: number
  percentual: number               // acertos / total * 100
  detalhes: Array<{
    questao_id: string
    resposta_usuario: Alternativa
    resposta_correta: Alternativa
    acertou: boolean
  }>
}

// ============================================================
// REDAÇÕES
// ============================================================

/** Trecho destacado pelo sistema de IA na redação */
export interface Highlight {
  trecho: string                   // Texto original do trecho
  tipo: 'erro' | 'melhoria' | 'positivo'
  sugestao: string                 // Sugestão de melhoria ou comentário
}

/** Redação corrigida pela IA */
export interface Redacao {
  id: string
  usuario_id: string               // FK para auth.users
  tema: string                     // Tema proposto
  texto: string                    // Texto completo da redação
  nota_total: number               // 0-1000
  nota_c1: number                  // Domínio da norma culta (0-200)
  nota_c2: number                  // Compreensão do tema (0-200)
  nota_c3: number                  // Argumentação (0-200)
  nota_c4: number                  // Coesão textual (0-200)
  nota_c5: number                  // Proposta de intervenção (0-200)
  feedback_ia: string              // Feedback geral gerado pela IA
  highlights_json: Highlight[]     // Trechos destacados com sugestões
  created_at: string
}

// ============================================================
// TEMAS DE REDAÇÃO
// ============================================================

/** Tema disponível para prática de redação */
export interface TemaRedacao {
  id: string
  ano: number | null               // Ano do ENEM, null se for tema de prática
  titulo: string
  descricao: string                // Contexto e motivadores do tema
  ativo: boolean
}

// ============================================================
// API RESPONSES
// ============================================================

/** Resposta genérica de sucesso da API */
export interface ApiSuccess<T = unknown> {
  data: T
  message?: string
}

/** Resposta de erro da API */
export interface ApiError {
  error: string
  details?: string
}

/** Payload para login */
export interface LoginPayload {
  email: string
  password: string
}

/** Payload para registro */
export interface RegisterPayload {
  email: string
  password: string
  nome: string
}

/** Payload para correção de redação */
export interface CorrecaoRedacaoPayload {
  tema: string
  texto: string
  userId: string
}

/** Resposta da correção da IA (antes de salvar no banco) */
export interface RespostaCorrecaoIA {
  nota_total: number
  nota_c1: number
  nota_c2: number
  nota_c3: number
  nota_c4: number
  nota_c5: number
  feedback_geral: string
  pontos_positivos: string[]
  pontos_melhorar: string[]
  highlights: Highlight[]
}

/** Filtros para busca de questões */
export interface FiltrosQuestoes {
  materia?: Materia
  ano?: number
  quantidade?: number              // Padrão: 10, máx: 45
}
