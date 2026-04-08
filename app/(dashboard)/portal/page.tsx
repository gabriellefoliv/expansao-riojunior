import KanbanBoard from '@/components/KanbanBoard'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { EjCard } from '@/types/kanban'
import { redirect } from 'next/navigation'
import LogoutButton from '@/components/LogoutButton'
import Link from 'next/link'
import Image from 'next/image'

export default async function PortalPage() {
  const cookieStore = await cookies()

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, ej_id, ejs ( nome )')
    .eq('id', user.id)
    .single()

  const ejsNode = profile?.ejs as any
  const orgName = ejsNode?.nome || (Array.isArray(ejsNode) ? ejsNode[0]?.nome : null) || 'Minha Empresa Júnior'
  const userEjId = profile?.ej_id

  const { data: rawCards, error } = await supabase
    .from('ej_cards')
    .select(`
      id, ej_id, indicator_id, status, prazo_interno, checklist_status,
      indicators (
        id, titulo, descricao, criterios_aceite, link_apoio, pilar, eixo, tipo
      )
    `)
    .eq('ej_id', userEjId)

  if (error) {
    console.error('Erro ao buscar dados do Kanban:', error)
  }

  const cards = (rawCards || []) as unknown as EjCard[]

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="bg-rj-blue-600 border-b-4 border-rj-green-500 px-8 py-6 shadow-md flex items-center justify-between">
        <div>
          <div className='flex justify-center items-center gap-6'>
            <Image
              src="/logo-branca-rj.png"
              alt="Logo RioJunior"
              width={180}
              height={180}
            />
            {/* <h1 className="text-2xl font-extrabold text-white tracking-tight">Portal de Federação</h1> */}
            {/* <p className="text-rj-blue-100 font-medium text-sm mt-1">{orgName}</p> */}
          </div>
        </div>
        <div className="flex items-center gap-4">
          {profile?.role === 'ADMIN' && (
            <Link href="/gerenciamento" className="text-sm font-bold text-rj-green-300 hover:text-white transition-colors mr-4">
              Painel Administrativo
            </Link>
          )}
          <span className="text-sm font-bold text-rj-blue-950 bg-rj-green-600 px-3 py-1.5 rounded-lg shadow-sm">
            {profile?.role === 'ADMIN' ? 'Acesso Administrativo' : `${orgName}`}
          </span>
          <LogoutButton variant="dark" />
        </div>
      </header>

      <main className="flex-1 overflow-hidden px-8 py-6">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-slate-800">Mapeamento de Indicadores</h2>
          <p className="text-sm text-slate-500 mt-1">
            Acompanhe e movimente o status dos indicadores necessários para a federação.
          </p>
        </div>

        <KanbanBoard initialCards={cards} />
      </main>
    </div>
  )
}
