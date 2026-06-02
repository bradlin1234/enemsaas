/**
 * src/app/api/simulado/questoes/route.ts
 *
 * API Route — Retorna questões aleatórias para um simulado.
 *
 * Método: GET
 * Query params:
 *   - materia?: string    (filtra por matéria)
 *   - ano?: number        (filtra por ano da prova)
 *   - quantidade?: number (padrão: 10, máximo: 45)
 *
 * Respostas:
 * - 200: Array de questões SEM gabarito (QuestaoPublica[])
 * - 400: Parâmetros inválidos
 * - 401: Usuário não autenticado
 * - 500: Erro interno
 *
 * Segurança:
 * - Requer autenticação
 * - Gabarito e explicação NUNCA são retornados nesta rota
 * - Quantidade limitada a 45 (máximo ENEM por área)
 * - RLS do Supabase garante que questoes só são lidas por autenticados
 */

import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { errorResponse, successResponse, shuffleArray } from '@/lib/utils'
import type { Materia, QuestaoPublica } from '@/lib/types'

/** Matérias válidas para validação de input */
const MATERIAS_VALIDAS: Materia[] = [
  'matematica', 'portugues', 'historia', 'geografia',
  'biologia', 'quimica', 'fisica', 'ingles', 'espanhol',
  'artes', 'educacao_fisica', 'filosofia', 'sociologia',
]

const QUANTIDADE_PADRAO = 10
const QUANTIDADE_MAXIMA = 45

export async function GET(request: NextRequest) {
  try {
    // 1. Verificar autenticação
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return errorResponse('Autenticação necessária', 401)
    }

    // 2. Extrair e validar query params
    const { searchParams } = new URL(request.url)

    const materiaParam = searchParams.get('materia')
    const anoParam = searchParams.get('ano')
    const quantidadeParam = searchParams.get('quantidade')

    // Valida matéria
    if (materiaParam && !MATERIAS_VALIDAS.includes(materiaParam as Materia)) {
      return errorResponse(
        `Matéria inválida. Valores aceitos: ${MATERIAS_VALIDAS.join(', ')}`,
        400
      )
    }

    // Valida ano
    let ano: number | undefined
    if (anoParam) {
      ano = parseInt(anoParam, 10)
      if (isNaN(ano) || ano < 1998 || ano > 2030) {
        return errorResponse('Ano inválido. Deve ser entre 1998 e 2030', 400)
      }
    }

    // Valida quantidade
    let quantidade = QUANTIDADE_PADRAO
    if (quantidadeParam) {
      quantidade = parseInt(quantidadeParam, 10)
      if (isNaN(quantidade) || quantidade < 1) {
        return errorResponse('Quantidade deve ser um número positivo', 400)
      }
      if (quantidade > QUANTIDADE_MAXIMA) {
        quantidade = QUANTIDADE_MAXIMA // Limita ao máximo silenciosamente
      }
    }

    // 3. Buscar questões no banco (sem os campos correta e explicacao)
    let query = supabase
      .from('questoes')
      .select('id, ano, materia, enunciado, imagem_url, alt_a, alt_b, alt_c, alt_d, alt_e')

    // Aplica filtros opcionais
    if (materiaParam) {
      query = query.eq('materia', materiaParam)
    }

    if (ano) {
      query = query.eq('ano', ano)
    }

    // Busca mais do que o necessário para poder randomizar
    query = query.limit(quantidade * 3)

    const { data: questoes, error: dbError } = await query

    if (dbError) {
      console.error('[simulado/questoes] Erro no banco:', dbError.message)
      return errorResponse('Erro ao buscar questões', 500)
    }

    if (!questoes || questoes.length === 0) {
      return successResponse([], 200, 'Nenhuma questão encontrada com os filtros aplicados')
    }

    // 4. Randomiza e limita à quantidade solicitada
    const questoesAleatorias: QuestaoPublica[] = shuffleArray(questoes).slice(0, quantidade) as QuestaoPublica[]

    return successResponse(
      questoesAleatorias,
      200,
      `${questoesAleatorias.length} questões carregadas`
    )
  } catch (err) {
    console.error('[simulado/questoes] Erro inesperado:', err)
    return errorResponse('Erro interno do servidor', 500)
  }
}
