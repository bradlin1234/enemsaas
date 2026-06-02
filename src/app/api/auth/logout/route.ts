/**
 * src/app/api/auth/logout/route.ts
 *
 * API Route — Encerra a sessão do usuário.
 *
 * Método: POST (sem body necessário)
 *
 * Respostas:
 * - 200: Logout realizado com sucesso
 * - 500: Erro interno do servidor
 *
 * Comportamento:
 * - Invalida o token de acesso no servidor do Supabase
 * - Limpa os cookies de sessão do browser
 * - Redireciona para /login (retornado no JSON para o client fazer o redirect)
 */

import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { errorResponse, successResponse } from '@/lib/utils'

export async function POST(request: NextRequest) {
  // Suprime aviso de parâmetro não usado (necessário pela assinatura do Next.js)
  void request

  try {
    const supabase = await createClient()

    // Encerra a sessão no Supabase (invalida o refresh token no servidor)
    const { error } = await supabase.auth.signOut()

    if (error) {
      console.error('[logout] Erro ao encerrar sessão:', error.message)
      return errorResponse('Erro ao encerrar sessão', 500)
    }

    return successResponse(
      { redirectTo: '/login' },
      200,
      'Logout realizado com sucesso'
    )
  } catch (err) {
    console.error('[logout] Erro inesperado:', err)
    return errorResponse('Erro interno do servidor', 500)
  }
}
