/**
 * src/app/api/auth/login/route.ts
 *
 * API Route — Login com email e senha.
 *
 * Método: POST
 * Body:   { email: string, password: string }
 *
 * Respostas:
 * - 200: Login bem-sucedido, retorna dados básicos do usuário
 * - 400: Dados inválidos (email/senha ausentes ou malformados)
 * - 401: Credenciais incorretas
 * - 500: Erro interno do servidor
 *
 * Segurança:
 * - Validação de input antes de chamar o Supabase
 * - Mensagens de erro genéricas para não vazar informações
 * - Sessão armazenada em cookies HttpOnly via @supabase/ssr
 */

import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { errorResponse, successResponse, isValidEmail } from '@/lib/utils'
import { checkRateLimit, getClientIp } from '@/lib/rateLimit'
import type { LoginPayload } from '@/lib/types'

export async function POST(request: NextRequest) {
  // Rate limiting: máx. 10 tentativas por IP por minuto
  const ip = getClientIp(request)
  const { allowed, retryAfter } = checkRateLimit(`login:${ip}`)
  if (!allowed) {
    return errorResponse(
      `Muitas tentativas. Aguarde ${retryAfter} segundos antes de tentar novamente.`,
      429
    )
  }

  try {
    // 1. Parse e validação do body
    let body: LoginPayload
    try {
      body = await request.json()
    } catch {
      return errorResponse('Body da requisição inválido ou não é JSON', 400)
    }

    const { email, password } = body

    // Validação de campos obrigatórios
    if (!email || !password) {
      return errorResponse('Email e senha são obrigatórios', 400)
    }

    if (!isValidEmail(email)) {
      return errorResponse('Formato de email inválido', 400)
    }

    if (typeof password !== 'string' || password.length < 6) {
      return errorResponse('Senha deve ter pelo menos 6 caracteres', 400)
    }

    // 2. Autenticação via Supabase
    const supabase = await createClient()

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.toLowerCase().trim(),
      password,
    })

    if (error) {
      // Não revela se o email existe ou não (prevenção de user enumeration)
      console.error('[login] Erro de autenticação:', error.message)
      return errorResponse('Credenciais inválidas', 401)
    }

    // 3. Busca o perfil do usuário para retornar dados extras
    const { data: profile } = (await supabase
      .from('profiles')
      .select('nome, status_assinatura')
      .eq('id', data.user.id)
      .single()) as any

    return successResponse(
      {
        user: {
          id: data.user.id,
          email: data.user.email,
          nome: profile?.nome ?? '',
          status_assinatura: profile?.status_assinatura ?? 'gratuito',
        },
      },
      200,
      'Login realizado com sucesso'
    )
  } catch (err) {
    console.error('[login] Erro inesperado:', err)
    return errorResponse('Erro interno do servidor', 500)
  }
}
