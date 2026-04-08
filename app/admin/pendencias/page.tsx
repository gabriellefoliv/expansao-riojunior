import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import LogoutButton from '@/components/LogoutButton'
import { MagnifyingGlassIcon, ClockIcon } from '@heroicons/react/24/outline'

export default async function PendenciasPage() {
  const cookieStore = await cookies()

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll() { },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/')
  }

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'ADMIN') redirect('/portal')

  const { data: pendencias, error } = await supabase
    .from('ej_cards')
    .select(`
      id,
      ej_id,
      status,
      ejs ( nome ),
      indicators ( titulo )
    `)
    .eq('status', 'Análise do Guardião')

  if (error) {
    console.error('Erro ao buscar pendências:', error)
  }

  const items = pendencias || []

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="bg-rj-blue-600 border-b-4 border-rj-green-500 px-8 py-6 shadow-md flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Análise de Pendências</h1>
          <p className="text-rj-blue-100 font-medium text-sm mt-1">
            Tarefas Pendentes para o Guardião: <span className="font-bold text-rj-blue-900 bg-rj-green-400 px-2 py-0.5 rounded-md ml-1">{items.length}</span>
          </p>
        </div>
        <div className="flex items-center gap-6">
          <Link href="/gerenciamento" className="text-sm font-bold text-rj-blue-200 hover:text-white transition-colors">
            Voltar ao Dashboard
          </Link>
          <span className="text-sm font-bold text-rj-blue-950 bg-rj-green-400 px-4 py-2 rounded-lg shadow-sm cursor-default">
            ADMIN
          </span>
          <LogoutButton variant="dark" />
        </div>
      </header>

      <main className="flex-1 overflow-auto px-8 py-8">
        <div className="mx-auto max-w-5xl">

          {items.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-sm">
              <CheckCircleIcon className="mx-auto h-12 w-12 text-emerald-400 mb-4" />
              <h3 className="text-lg font-bold text-slate-800">Tudo limpo por aqui!</h3>
              <p className="text-slate-500 mt-2">Nenhuma tarefa aguardando análise no momento.</p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Nome da EJ
                    </th>
                    <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Indicador
                    </th>
                    <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Data de Envio
                    </th>
                    <th scope="col" className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Ação
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-100">
                  {items.map((item: any) => {
                    const ejName = item.ejs?.nome || 'EJ Desconhecida';
                    const indicatorTitle = item.indicators?.titulo || 'Indicador Desconhecido';

                    return (
                      <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-bold text-slate-800">{ejName}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-slate-600 font-medium">{indicatorTitle}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center text-sm text-slate-500">
                            <ClockIcon className="flex-shrink-0 mr-1.5 h-4 w-4 text-slate-400" />
                            Recente
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <Link
                            href={`/gerenciamento?ej_id=${item.ej_id}`}
                            className="inline-flex items-center gap-1.5 bg-rj-blue-50 text-rj-blue-700 hover:bg-rj-blue-100 hover:text-rj-blue-800 px-3 py-1.5 rounded-lg border border-rj-blue-200 transition-colors font-bold shadow-sm"
                          >
                            <MagnifyingGlassIcon className="w-4 h-4" />
                            Analisar
                          </Link>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

function CheckCircleIcon(props: any) {
  return (
    <svg fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  )
}
