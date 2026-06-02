/**
 * src/lib/supabase/server.ts
 *
 * Cliente Supabase para uso em SERVER COMPONENTS, API Routes e
 * Server Actions do Next.js App Router.
 *
 * Diferenças em relação ao client.ts:
 * - Usa createServerClient do @supabase/ssr
 * - Lê e grava cookies via Next.js cookies() para manter a sessão
 * - Suporta refresh automático de tokens de autenticação
 * - Seguro para usar no servidor (sem exposição ao browser)
 *
 * ⚠️  Deve ser chamado dentro de uma função async, pois o cookies()
 *     do Next.js é uma API assíncrona no Next.js 15+.
 */

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import type { Database } from './database.types'

/**
 * Cria um cliente Supabase com suporte a cookies do servidor.
 * Necessário para que o Supabase possa:
 * 1. Ler o token de sessão dos cookies da requisição
 * 2. Renovar tokens expirados e gravar os novos nos cookies da resposta
 */
export async function createClient() {
  // No Next.js 15, cookies() é uma função assíncrona
  const cookieStore = await cookies()

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        /**
         * Lê todos os cookies presentes na requisição.
         * O Supabase usa isso para encontrar o token de sessão.
         */
        getAll() {
          return cookieStore.getAll()
        },

        /**
         * Grava cookies novos/atualizados na resposta.
         * Usado principalmente para renovar tokens de acesso expirados.
         */
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options)
            })
          } catch {
            // O método set pode falhar em Server Components que já enviaram
            // headers. Isso é esperado e pode ser ignorado com segurança,
            // pois o middleware já cuida da renovação de tokens.
          }
        },
      },
    }
  )
}
