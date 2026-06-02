/**
 * src/lib/utils.ts
 *
 * Funções utilitárias compartilhadas entre as API routes e
 * componentes da plataforma AprovaENEM.
 *
 * Mantidas puras (sem efeitos colaterais) para facilitar testes.
 */

import { type NextRequest, NextResponse } from 'next/server'
import type { ApiError } from './types'

// ============================================================
// VALIDAÇÃO DE INPUTS
// ============================================================

/**
 * Verifica se uma string é um email válido.
 * Usa regex simples mas suficiente para validação de input.
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

/**
 * Verifica se uma senha atende aos requisitos mínimos:
 * - Pelo menos 8 caracteres
 * - Pelo menos 1 letra maiúscula
 * - Pelo menos 1 número
 */
export function isValidPassword(password: string): boolean {
  if (password.length < 8) return false
  if (!/[A-Z]/.test(password)) return false
  if (!/[0-9]/.test(password)) return false
  return true
}

/**
 * Sanitiza texto removendo caracteres de controle e limitando tamanho.
 * Usado para prevenir injeção de dados maliciosos nos prompts de IA.
 */
export function sanitizeText(text: string, maxLength = 5000): string {
  return text
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '') // remove control chars
    .trim()
    .slice(0, maxLength)
}

/**
 * Verifica se uma string UUID é válida (formato UUID v4).
 */
export function isValidUUID(uuid: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
  return uuidRegex.test(uuid)
}

// ============================================================
// RESPOSTAS DE API PADRONIZADAS
// ============================================================

/**
 * Cria uma resposta de erro padronizada para as API routes.
 * Garante que todos os erros sigam o mesmo formato { error, details }.
 */
export function errorResponse(
  message: string,
  status: number = 400,
  details?: string
): NextResponse<ApiError> {
  return NextResponse.json(
    { error: message, ...(details ? { details } : {}) },
    { status }
  )
}

/**
 * Cria uma resposta de sucesso padronizada para as API routes.
 */
export function successResponse<T>(
  data: T,
  status: number = 200,
  message?: string
): NextResponse {
  return NextResponse.json(
    { data, ...(message ? { message } : {}) },
    { status }
  )
}

// ============================================================
// CÁLCULOS DE NOTAS
// ============================================================

/**
 * Calcula o percentual de acertos de um simulado.
 * Retorna um número entre 0 e 100 com 1 casa decimal.
 */
export function calcularPercentual(acertos: number, total: number): number {
  if (total === 0) return 0
  return Math.round((acertos / total) * 1000) / 10
}

/**
 * Classifica o desempenho de um aluno com base no percentual.
 * Baseado em faixas típicas do ENEM.
 */
export function classificarDesempenho(percentual: number): string {
  if (percentual >= 80) return 'Excelente'
  if (percentual >= 60) return 'Bom'
  if (percentual >= 40) return 'Regular'
  if (percentual >= 20) return 'Insuficiente'
  return 'Muito insuficiente'
}

/**
 * Soma as notas por competência e retorna o total (máx 1000).
 */
export function calcularNotaTotal(
  c1: number,
  c2: number,
  c3: number,
  c4: number,
  c5: number
): number {
  return Math.min(1000, c1 + c2 + c3 + c4 + c5)
}

// ============================================================
// AUTENTICAÇÃO / HEADERS
// ============================================================

/**
 * Extrai o Bearer token do header Authorization.
 * Retorna null se não encontrado ou malformado.
 */
export function extractBearerToken(request: NextRequest): string | null {
  const authHeader = request.headers.get('authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null
  return authHeader.slice(7)
}

// ============================================================
// FORMATAÇÃO
// ============================================================

/**
 * Formata uma data ISO 8601 para o formato brasileiro (DD/MM/AAAA).
 */
export function formatarData(isoDate: string): string {
  const date = new Date(isoDate)
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

/**
 * Retorna o label legível de uma matéria.
 */
export function labelMateria(materia: string): string {
  const labels: Record<string, string> = {
    matematica: 'Matemática',
    portugues: 'Língua Portuguesa',
    historia: 'História',
    geografia: 'Geografia',
    biologia: 'Biologia',
    quimica: 'Química',
    fisica: 'Física',
    ingles: 'Inglês',
    espanhol: 'Espanhol',
    artes: 'Artes',
    educacao_fisica: 'Educação Física',
    filosofia: 'Filosofia',
    sociologia: 'Sociologia',
  }
  return labels[materia] ?? materia
}

// ============================================================
// ARRAY UTILITIES
// ============================================================

/**
 * Embaralha um array de forma aleatória usando o algoritmo Fisher-Yates.
 * Usado para randomizar a ordem das questões nos simulados.
 */
export function shuffleArray<T>(array: T[]): T[] {
  const result = [...array]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}
