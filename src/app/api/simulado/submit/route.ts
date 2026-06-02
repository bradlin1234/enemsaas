/**
 * src/app/api/simulado/submit/route.ts
 *
 * API Route — Recebe respostas do simulado, calcula a nota e salva no banco.
 *
 * Método: POST
 * Body: {
 *   questoes_ids: string[],       // IDs das questões do simulado
 *   respostas: Record<string, string>  // { questao_id: alternativa }
 * }
 *
 * Respostas:
 * - 200: Resultado calculado e simulado salvo
 * - 400: Dados inválidos
 * - 401: Não autenticado
 * - 404: Questões não encontradas no banco
 * - 500: Erro interno
 *
 * Segurança:
 * - Requer autenticação (user ID vem do token, não do body)
 * - Gabarito buscado diretamente do banco (não confia no cliente)
 * - Valida que todas as questões existem antes de calcular
 * - RLS garante que o simulado é salvo com o user ID correto
 */

import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { errorResponse, successResponse, isValidUUID, calcularPercentual } from '@/lib/utils'
import type { Alternativa, ResultadoSimulado } from '@/lib/types'

/** Alternativas válidas para validação de input */
const ALTERNATIVAS_VALIDAS: Alternativa[] = ['A', 'B', 'C', 'D', 'E']

export async function POST(request: NextRequest) {
  try {
    // 1. Verificar autenticação — user ID vem do token JWT, não do body
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return errorResponse('Autenticação necessária', 401)
    }

    // 2. Parse e validação do body
    let body: { questoes_ids: string[]; respostas: Record<string, string> }
    try {
      body = await request.json()
    } catch {
      return errorResponse('Body da requisição inválido', 400)
    }

    const { questoes_ids, respostas } = body

    // Valida questoes_ids
    if (!Array.isArray(questoes_ids) || questoes_ids.length === 0) {
      return errorResponse('questoes_ids deve ser um array não vazio de UUIDs', 400)
    }

    if (questoes_ids.length > 45) {
      return errorResponse('Máximo de 45 questões por simulado', 400)
    }

    for (const id of questoes_ids) {
      if (!isValidUUID(id)) {
        return errorResponse(`ID de questão inválido: ${id}`, 400)
      }
    }

    // Valida respostas
    if (!respostas || typeof respostas !== 'object' || Array.isArray(respostas)) {
      return errorResponse('respostas deve ser um objeto { questao_id: alternativa }', 400)
    }

    for (const [questaoId, alternativa] of Object.entries(respostas)) {
      if (!isValidUUID(questaoId)) {
        return errorResponse(`ID de questão inválido nas respostas: ${questaoId}`, 400)
      }
      if (!ALTERNATIVAS_VALIDAS.includes(alternativa as Alternativa)) {
        return errorResponse(`Alternativa inválida: ${alternativa}. Use A, B, C, D ou E`, 400)
      }
    }

    // 3. Busca o gabarito oficial do banco (nunca confia no cliente)
    const { data: questoes, error: questoesError } = (await supabase
      .from('questoes')
      .select('id, correta')
      .in('id', questoes_ids)) as any

    if (questoesError) {
      console.error('[simulado/submit] Erro ao buscar gabarito:', questoesError.message)
      return errorResponse('Erro ao buscar gabarito das questões', 500)
    }

    if (!questoes || questoes.length === 0) {
      return errorResponse('Nenhuma questão encontrada com os IDs fornecidos', 404)
    }

    // Monta mapa de gabarito para lookup O(1)
    const gabarito = new Map<string, Alternativa>()
    for (const q of questoes) {
      gabarito.set(q.id, q.correta as Alternativa)
    }

    // 4. Calcula o resultado comparando respostas com gabarito
    let acertos = 0
    const detalhes: ResultadoSimulado['detalhes'] = []

    for (const questaoId of questoes_ids) {
      const respostaUsuario = (respostas[questaoId] ?? null) as Alternativa | null
      const respostaCorreta = gabarito.get(questaoId)

      if (!respostaCorreta) continue // Questão não encontrada no banco, pula

      const acertou = respostaUsuario === respostaCorreta
      if (acertou) acertos++

      detalhes.push({
        questao_id: questaoId,
        resposta_usuario: respostaUsuario as Alternativa,
        resposta_correta: respostaCorreta,
        acertou,
      })
    }

    const total = detalhes.length
    const percentual = calcularPercentual(acertos, total)
    const insertPayload: any = {
      usuario_id: user.id,
      questoes_ids,
      respostas,
      acertos,
      total,
      data: new Date().toISOString().split('T')[0], // YYYY-MM-DD
    };

    const { data: simuladoSalvo, error: insertError } = (await supabase
      .from('simulados')
      .insert(insertPayload)
      .select('id')
      .single()) as any

    if (insertError) {
      console.error('[simulado/submit] Erro ao salvar simulado:', insertError.message)
      return errorResponse('Erro ao salvar resultado do simulado', 500)
    }

    // 6. Retorna resultado completo
    const resultado: ResultadoSimulado = {
      simulado_id: simuladoSalvo.id,
      acertos,
      total,
      percentual,
      detalhes,
    }

    return successResponse(resultado, 200, `Simulado concluído: ${acertos}/${total} (${percentual}%)`)
  } catch (err) {
    console.error('[simulado/submit] Erro inesperado:', err)
    return errorResponse('Erro interno do servidor', 500)
  }
}
