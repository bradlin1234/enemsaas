/**
 * src/app/api/auth/register/route.ts
 *
 * API Route — Cadastro de novo usuário.
 *
 * Método: POST
 * Body:   { email: string, password: string, nome: string }
 *
 * Respostas:
 * - 201: Usuário criado com sucesso
 * - 400: Dados inválidos (campos ausentes, senha fraca, email já existe)
 * - 500: Erro interno do servidor
 *
 * Segurança:
 * - Validação rigorosa de senha (mínimo 8 chars, 1 maiúscula, 1 número)
 * - Nome sanitizado para evitar injeção de dados
 * - Supabase cria automaticamente o perfil via trigger no banco
 */

import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import {
  errorResponse,
  successResponse,
  isValidEmail,
  isValidPassword,
  sanitizeText,
} from '@/lib/utils'
import { checkRateLimit, getClientIp } from '@/lib/rateLimit'
import type { RegisterPayload } from '@/lib/types'

export async function POST(request: NextRequest) {
  // Rate limiting: máx. 5 registros por IP por hora
  const ip = getClientIp(request)
  const { allowed, retryAfter } = checkRateLimit(`register:${ip}`)
  if (!allowed) {
    return errorResponse(
      `Muitas tentativas. Aguarde ${retryAfter} segundos e tente novamente.`,
      429
    )
  }

  try {
    // 1. Parse e validação do body
    let body: RegisterPayload
    try {
      body = await request.json()
    } catch {
      return errorResponse('Body da requisição inválido ou não é JSON', 400)
    }

    const { email, password, nome } = body

    // Validação de campos obrigatórios
    if (!email || !password || !nome) {
      return errorResponse('Email, senha e nome são obrigatórios', 400)
    }

    if (!isValidEmail(email)) {
      return errorResponse('Formato de email inválido', 400)
    }

    if (!isValidPassword(password)) {
      return errorResponse(
        'Senha inválida. Deve ter pelo menos 8 caracteres, 1 letra maiúscula e 1 número.',
        400
      )
    }

    const nomeSanitizado = sanitizeText(nome, 100)
    if (nomeSanitizado.length < 2) {
      return errorResponse('Nome deve ter pelo menos 2 caracteres', 400)
    }

    // 2. Criação do usuário no Supabase Auth
    const supabase = await createClient()

    const { data, error } = await supabase.auth.signUp({
      email: email.toLowerCase().trim(),
      password,
      options: {
        // Metadados passados ao trigger handle_new_user() para criar o perfil
        data: {
          nome: nomeSanitizado,
        },
      },
    })

    if (error) {
      console.error('[register] Erro ao criar usuário:', error.message)

      // Trata erro de email já cadastrado de forma amigável
      if (error.message.toLowerCase().includes('already registered')) {
        return errorResponse('Este email já está cadastrado', 400)
      }

      return errorResponse('Não foi possível criar a conta', 400)
    }

    if (!data.user) {
      return errorResponse('Erro ao criar usuário', 500)
    }

    return successResponse(
      {
        user: {
          id: data.user.id,
          email: data.user.email,
          nome: nomeSanitizado,
        },
        // Indica se o email de confirmação foi enviado
        confirmacaoPendente: !data.session,
      },
      201,
      'Conta criada com sucesso'
    )
  } catch (err) {
    console.error('[register] Erro inesperado:', err)
    return errorResponse('Erro interno do servidor', 500)
  }
}
