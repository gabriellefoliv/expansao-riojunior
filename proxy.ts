import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  // Criamos o cliente Server do Supabase usando o package @supabase/ssr 
  // (essencial para manipulação de cookies e persistência de sessão no Next.js App Router)
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Checa a sessão do usuário (refreshing the token if needed)
  const { data: { user } } = await supabase.auth.getUser()

  const { pathname } = request.nextUrl

  // 1. Redirecionamento de não logados 
  // (Usuários não logados vão para /)
  if (!user && pathname !== '/' && !pathname.startsWith('/cadastro') && !pathname.startsWith('/conteudo')) {
    const url = request.nextUrl.clone()
    url.pathname = '/'
    return NextResponse.redirect(url)
  }

  // 2. Proteção de rotas para usuários logados
  if (user) {
    // Busca informações completas do perfil para controle de rotas
    const { data: profile } = await supabase.from('profiles').select('role, ej_id').eq('id', user.id).single()
    const role = profile?.role || 'EJ_USER'
    const ejId = profile?.ej_id

    // Helper para redirecionamento limpo
    const redirectUrl = (path: string) => {
      const url = request.nextUrl.clone()
      url.pathname = path
      return NextResponse.redirect(url)
    }

    // Lógica para rotas de autenticação (não deve acessar se já estiver logado)
    if (pathname === '/' || pathname.startsWith('/cadastro')) {
       if (role === 'ADMIN') return redirectUrl('/gerenciamento')
       if (!ejId) return redirectUrl('/onboarding')
       return redirectUrl('/portal')
    }
    
    // Tentativa de acesso ao /gerenciamento ou /admin (Só Admins)
    if (pathname.startsWith('/gerenciamento') || pathname.startsWith('/admin')) {
      if (role !== 'ADMIN') {
        return redirectUrl('/portal')
      }
    }

    // Lógica principal: Interceptação para Onboarding e Portal
    if (pathname.startsWith('/portal')) {
      // Se for ADMIN, o lugar dele é no gerenciamento, não no portal padrão
      if (role === 'ADMIN') {
        return redirectUrl('/gerenciamento')
      }
      
      // Se não for Admin e não tiver EJ atrelada, não pode ver o portal.
      if (!ejId) {
        return redirectUrl('/onboarding')
      }
    }

    // Impede o usuário de acessar o onboarding de novo se ele já tem EJ ou é ADMIN
    if (pathname.startsWith('/onboarding')) {
       if (role === 'ADMIN') return redirectUrl('/gerenciamento')
       if (ejId) return redirectUrl('/portal')
    }
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    /*
     * Matcher ignora rotas estáticas do Next e imagens para economizar invocações no Middleware
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
