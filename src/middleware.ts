/**
 * src/middleware.ts
 *
 * Middleware do Next.js — Proteção de rotas e segurança.
 *
 * - Redireciona usuários não autenticados para /login
 * - Redireciona usuários autenticados para /dashboard se tentarem acessar /login ou /cadastro
 * - Usa @supabase/ssr para verificar sessão via cookies HttpOnly (seguro)
 * - Renova tokens Supabase automaticamente a cada request
 */

import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

/** Rotas que exigem login */
const ROTAS_PROTEGIDAS = ['/dashboard', '/simulado', '/redacao']

/** Rotas só para não-logados (redireciona logados para dashboard) */
const ROTAS_PUBLICAS_APENAS = ['/login', '/cadastro']

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Verifica sessão do usuário (renova token se necessário)
  const { data: { user } } = await supabase.auth.getUser()

  const pathname = request.nextUrl.pathname

  // Rota protegida sem sessão → redireciona para login
  const isProtegida = ROTAS_PROTEGIDAS.some((r) => pathname.startsWith(r))
  if (isProtegida && !user) {
    const loginUrl = request.nextUrl.clone()
    loginUrl.pathname = '/login'
    loginUrl.searchParams.set('redirectTo', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // Usuário logado tentando acessar rotas de visitante (/login, /cadastro ou /) → vai para dashboard
  const isVisitanteApenas = ROTAS_PUBLICAS_APENAS.some((r) => pathname.startsWith(r)) || pathname === '/';
  if (isVisitanteApenas && user) {
    const dashboardUrl = request.nextUrl.clone()
    dashboardUrl.pathname = '/dashboard'
    return NextResponse.redirect(dashboardUrl)
  }

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|woff|woff2)$).*)',
  ],
}
