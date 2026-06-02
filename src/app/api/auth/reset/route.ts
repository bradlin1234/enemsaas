/**
 * src/app/api/auth/reset/route.ts
 *
 * API Route — Envio de e-mail para redefinição de senha.
 * Usa o Supabase Auth resetPasswordForEmail.
 *
 * Método: POST
 * Body: { email: string }
 *
 * Segurança:
 * - Sempre retorna 200 para não revelar se o email existe (anti user-enumeration)
 * - Rate limiting aplicado
 */

import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { errorResponse, successResponse, isValidEmail } from '@/lib/utils'
import { checkRateLimit, getClientIp } from '@/lib/rateLimit'

export async function POST(request: NextRequest) {
  // Rate limiting: máx. 3 resets por IP por hora
  const ip = getClientIp(request)
  const { allowed, retryAfter } = checkRateLimit(`reset:${ip}`)
  if (!allowed) {
    return errorResponse(`Muitas tentativas. Aguarde ${retryAfter} segundos.`, 429)
  }

  try {
    let body: { email: string }
    try {
      body = await request.json()
    } catch {
      return errorResponse('Body inválido', 400)
    }

    const { email } = body

    if (!email || !isValidEmail(email)) {
      return errorResponse('Email inválido', 400)
    }

    const supabase = await createClient()

    // Enviamos o e-mail de reset mas SEMPRE retornamos sucesso
    // para não vazar se o email existe ou não no sistema
    await supabase.auth.resetPasswordForEmail(email.toLowerCase().trim(), {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || 'https://enem.bradbot.site'}/api/auth/callback`,
    })

    return successResponse({}, 200, 'Se este e-mail estiver cadastrado, você receberá as instruções em breve.')
  } catch (err) {
    console.error('[auth/reset] Erro:', err)
    // Retorna sucesso mesmo em caso de erro para não vazar informações
    return successResponse({}, 200, 'Se este e-mail estiver cadastrado, você receberá as instruções em breve.')
  }
}
