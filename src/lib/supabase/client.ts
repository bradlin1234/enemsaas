/**
 * src/lib/supabase/client.ts
 *
 * Cliente Supabase para uso em componentes CLIENT-SIDE (browser).
 *
 * ⚠️  Este cliente usa apenas a ANON KEY pública e deve ser usado
 *     somente em componentes com 'use client'. Para Server Components
 *     e API Routes, use o cliente em ./server.ts.
 *
 * O padrão de singleton garante que apenas uma instância do cliente
 * seja criada durante o ciclo de vida da aplicação no browser.
 */

import { createBrowserClient } from '@supabase/ssr'
import type { Database } from './database.types'

/**
 * Cria (ou reutiliza) o cliente Supabase para o browser.
 * As variáveis de ambiente NEXT_PUBLIC_* são seguras para o client-side.
 */
export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
