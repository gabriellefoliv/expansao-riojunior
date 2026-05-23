import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import KanbanBoard from '@/components/KanbanBoard'
import HeatmapCorrida from '@/components/HeatmapCorrida'
import EjSelector from './EjSelector'
import { EjCard } from '@/types/kanban'
import LogoutButton from '@/components/LogoutButton'

export default async function GerenciamentoPage(
  props: { searchParams: Promise<{ ej_id?: string }> }
) {
  const searchParams = await props.searchParams;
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
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'ADMIN') {
    redirect('/portal')
  }

  const { data: ejsList } = await supabase
    .from('ejs')
    .select('id, nome, evento_presenca, faturamento_atual')
    .order('nome')

  const allEjs = ejsList || []

  if (allEjs.length === 0) {
    return (
      <div className="flex min-h-screen flex-col bg-slate-50 items-center justify-center">
        <h1 className="text-2xl font-bold text-slate-800">Painel de Gerenciamento Vazio</h1>
        <p className="text-slate-500 mt-2">Nenhuma Empresa Júnior cadastrada no sistema.</p>
      </div>
    )
  }

  const activeEjId = searchParams.ej_id || allEjs[0].id
  const isAll = activeEjId === 'all'
  const activeEjName = isAll ? 'Visão da Rede (Corrida de Federação)' : allEjs.find(ej => ej.id === activeEjId)?.nome || 'EJ Desconhecida'

  let rawCards: any[] | null = null
  let error: any = null

  if (isAll) {
    const res = await supabase
      .from('ej_cards')
      .select(`
        id, ej_id, indicator_id, status, prazo_interno, checklist_status,
        indicators (
           id, titulo, descricao, criterios_aceite, link_apoio, pilar, eixo, tipo
        )
      `)
    rawCards = res.data
    error = res.error
  } else {
    const res = await supabase
      .from('ej_cards')
      .select(`
        id, ej_id, indicator_id, status, prazo_interno, checklist_status,
        indicators (
           id, titulo, descricao, criterios_aceite, link_apoio, pilar, eixo, tipo
        )
      `)
      .eq('ej_id', activeEjId)
    rawCards = res.data
    error = res.error
  }

  const cards = (rawCards || []) as unknown as EjCard[]

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="bg-rj-blue-600 border-b-4 border-rj-green-500 px-8 py-6 shadow-md flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Painel de Gerenciamento</h1>
          <p className="text-rj-blue-100 font-medium text-sm mt-1">Visão Global do Administrador</p>
        </div>
        <div className="flex items-center gap-6">
          <EjSelector ejs={allEjs} activeEjId={activeEjId} />

          <span className="text-sm font-bold text-rj-blue-950 bg-rj-green-400 px-4 py-2 rounded-lg shadow-sm cursor-default">
            ADMIN
          </span>
          <LogoutButton variant="dark" />
        </div>
      </header>

      <main className="flex-1 overflow-hidden px-8 py-6">
        <div className="mb-6 bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              Mapeamento: <span className="text-rj-blue-600">{activeEjName}</span>
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {isAll ? 'Acompanhe o avanço de todas as EJs nos critérios de federação.' : 'Acompanhe e movimente visualmente o status dos indicadores desta EJ.'}
            </p>
          </div>
        </div>

        {isAll ? (
          <HeatmapCorrida initialEjs={allEjs} cards={cards} />
        ) : (
          <KanbanBoard key={activeEjId} initialCards={cards} />
        )}
      </main>
    </div>
  )
}
