/**
 * src/app/api/redacao/corrigir/route.ts
 *
 * API Route — Envia a redação para correção pela IA Kimi (Moonshot AI)
 * e salva o resultado no banco de dados.
 *
 * Método: POST
 * Body: {
 *   tema: string,    // Tema da redação
 *   texto: string,   // Texto completo da redação do aluno
 *   userId: string   // UUID do usuário (validado contra o token JWT)
 * }
 *
 * Respostas:
 * - 200: Redação corrigida e salva, retorna resultado completo
 * - 400: Dados inválidos (texto muito curto/longo, tema ausente)
 * - 401: Não autenticado ou userId não corresponde ao token
 * - 422: Resposta da IA não pôde ser processada
 * - 500: Erro interno ou falha na API da Kimi
 *
 * Segurança:
 * - userId do body é validado contra o token JWT (anti-spoofing)
 * - KIMI_API_KEY nunca é exposta ao client
 * - Texto sanitizado antes de enviar à IA
 * - Timeout de 60s para a chamada à API da Kimi
 * - Resultado validado antes de salvar no banco
 */

import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import {
  errorResponse,
  successResponse,
  isValidUUID,
  sanitizeText,
  calcularNotaTotal,
} from '@/lib/utils'
import type { CorrecaoRedacaoPayload, RespostaCorrecaoIA } from '@/lib/types'

/** Comprimento mínimo de uma redação válida (em caracteres) */
const TEXTO_MIN_CHARS = 100

/** Comprimento máximo (evita abuso da API Kimi e custos excessivos) */
const TEXTO_MAX_CHARS = 5000

/** URL base da API Moonshot/Kimi */
const KIMI_API_URL = 'https://api.moonshot.cn/v1/chat/completions'

/** Modelo Kimi a ser utilizado */
const KIMI_MODEL = 'moonshot-v1-8k'

/**
 * Prompt do sistema para correção de redações do ENEM.
 * Instruções precisas para garantir JSON válido e estruturado.
 */
const SYSTEM_PROMPT = `Você é um especialista em correção de redações do ENEM. Analise a redação do candidato nas 5 competências do ENEM (C1: Domínio da norma culta; C2: Compreensão do tema; C3: Argumentação; C4: Coesão textual; C5: Proposta de intervenção). Para cada competência, atribua uma nota de 0 a 200. Retorne um JSON com: { nota_total, nota_c1, nota_c2, nota_c3, nota_c4, nota_c5, feedback_geral, pontos_positivos: [], pontos_melhorar: [], highlights: [{trecho, tipo, sugestao}] }. No campo highlights, aponte trechos específicos do texto original que poderiam ser melhorados. Responda APENAS com o JSON, sem texto adicional antes ou depois.`

/**
 * Chama a API da Kimi e retorna a análise da redação.
 * Lança erro se a chamada falhar ou o JSON for inválido.
 */
async function corrigirComKimi(
  tema: string,
  texto: string
): Promise<RespostaCorrecaoIA> {
  const apiKey = process.env.KIMI_API_KEY
  if (!apiKey) {
    throw new Error('KIMI_API_KEY não configurada no ambiente')
  }

  const userMessage = `Tema: ${tema}\n\nRedação:\n${texto}`

  const response = await fetch(KIMI_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: KIMI_MODEL,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userMessage },
      ],
      temperature: 0.3,   // Temperatura baixa para respostas mais consistentes
      max_tokens: 2000,
    }),
    // Timeout de 60 segundos para a análise da IA
    signal: AbortSignal.timeout(60_000),
  })

  if (!response.ok) {
    const errorText = await response.text().catch(() => 'sem detalhes')
    throw new Error(`Kimi API retornou status ${response.status}: ${errorText}`)
  }

  const responseData = await response.json()
  const content: string = responseData?.choices?.[0]?.message?.content ?? ''

  if (!content) {
    throw new Error('Kimi API retornou resposta vazia')
  }

  // Tenta extrair JSON da resposta (às vezes a IA adiciona ```json ... ```)
  const jsonMatch = content.match(/\{[\s\S]*\}/)
  if (!jsonMatch) {
    throw new Error('Resposta da IA não contém JSON válido')
  }

  let parsed: RespostaCorrecaoIA
  try {
    parsed = JSON.parse(jsonMatch[0])
  } catch {
    throw new Error('Falha ao parsear JSON da resposta da IA')
  }

  // Valida campos obrigatórios e limita notas ao intervalo válido
  const clamp = (v: unknown, min: number, max: number): number => {
    const n = Number(v)
    return isNaN(n) ? 0 : Math.max(min, Math.min(max, Math.round(n)))
  }

  return {
    nota_c1: clamp(parsed.nota_c1, 0, 200),
    nota_c2: clamp(parsed.nota_c2, 0, 200),
    nota_c3: clamp(parsed.nota_c3, 0, 200),
    nota_c4: clamp(parsed.nota_c4, 0, 200),
    nota_c5: clamp(parsed.nota_c5, 0, 200),
    nota_total: clamp(parsed.nota_total, 0, 1000),
    feedback_geral: String(parsed.feedback_geral ?? ''),
    pontos_positivos: Array.isArray(parsed.pontos_positivos) ? parsed.pontos_positivos : [],
    pontos_melhorar: Array.isArray(parsed.pontos_melhorar) ? parsed.pontos_melhorar : [],
    highlights: Array.isArray(parsed.highlights) ? parsed.highlights : [],
  }
}

export async function POST(request: NextRequest) {
  try {
    // 1. Verifica autenticação
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return errorResponse('Autenticação necessária', 401)
    }

    // 2. Parse e validação do body
    let body: CorrecaoRedacaoPayload
    try {
      body = await request.json()
    } catch {
      return errorResponse('Body da requisição inválido', 400)
    }

    const { tema, texto, userId } = body

    // Valida userId — deve corresponder ao usuário autenticado (anti-spoofing)
    if (!userId || !isValidUUID(userId)) {
      return errorResponse('userId inválido', 400)
    }

    if (userId !== user.id) {
      return errorResponse('userId não corresponde ao usuário autenticado', 401)
    }

    // Valida tema
    if (!tema || typeof tema !== 'string') {
      return errorResponse('Tema é obrigatório', 400)
    }
    const temaSanitizado = sanitizeText(tema, 300)
    if (temaSanitizado.length < 5) {
      return errorResponse('Tema muito curto (mínimo 5 caracteres)', 400)
    }

    // Valida texto da redação
    if (!texto || typeof texto !== 'string') {
      return errorResponse('Texto da redação é obrigatório', 400)
    }
    const textoSanitizado = sanitizeText(texto, TEXTO_MAX_CHARS)
    if (textoSanitizado.length < TEXTO_MIN_CHARS) {
      return errorResponse(
        `Redação muito curta. Mínimo de ${TEXTO_MIN_CHARS} caracteres.`,
        400
      )
    }
    if (texto.length > TEXTO_MAX_CHARS) {
      return errorResponse(
        `Redação muito longa. Máximo de ${TEXTO_MAX_CHARS} caracteres.`,
        400
      )
    }

    // 3. Chama a API da Kimi para correção
    let resultado: RespostaCorrecaoIA
    try {
      resultado = await corrigirComKimi(temaSanitizado, textoSanitizado)
    } catch (kimiError) {
      console.error('[redacao/corrigir] Erro na API Kimi:', kimiError)

      if (kimiError instanceof Error && kimiError.name === 'AbortError') {
        return errorResponse('A análise da IA demorou muito. Tente novamente.', 504)
      }

      return errorResponse('Erro ao processar a redação com a IA', 500)
    }

    // 4. Recalcula nota_total a partir das competências (mais confiável)
    const notaTotalCalculada = calcularNotaTotal(
      resultado.nota_c1,
      resultado.nota_c2,
      resultado.nota_c3,
      resultado.nota_c4,
      resultado.nota_c5
    )

    // 5. Salva no banco de dados
    const insertPayload: any = {
      usuario_id: user.id,
      tema: temaSanitizado,
      texto: textoSanitizado,
      nota_total: notaTotalCalculada,
      nota_c1: resultado.nota_c1,
      nota_c2: resultado.nota_c2,
      nota_c3: resultado.nota_c3,
      nota_c4: resultado.nota_c4,
      nota_c5: resultado.nota_c5,
      feedback_ia: resultado.feedback_geral,
      highlights_json: resultado.highlights,
    };

    const { data: redacaoSalva, error: insertError } = (await supabase
      .from('redacoes')
      .insert(insertPayload)
      .select('id')
      .single()) as any

    if (insertError) {
      console.error('[redacao/corrigir] Erro ao salvar redação:', insertError.message)
      return errorResponse('Erro ao salvar o resultado da correção', 500)
    }

    // 6. Retorna resultado completo
    return successResponse(
      {
        redacao_id: redacaoSalva.id,
        nota_total: notaTotalCalculada,
        nota_c1: resultado.nota_c1,
        nota_c2: resultado.nota_c2,
        nota_c3: resultado.nota_c3,
        nota_c4: resultado.nota_c4,
        nota_c5: resultado.nota_c5,
        feedback_geral: resultado.feedback_geral,
        pontos_positivos: resultado.pontos_positivos,
        pontos_melhorar: resultado.pontos_melhorar,
        highlights: resultado.highlights,
      },
      200,
      `Redação corrigida com sucesso. Nota total: ${notaTotalCalculada}/1000`
    )
  } catch (err) {
    console.error('[redacao/corrigir] Erro inesperado:', err)
    return errorResponse('Erro interno do servidor', 500)
  }
}
