import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import LogoutButton from '@/components/LogoutButton'
import UploadForm from './UploadForm'

export default async function AulasAdminPage() {
  const cookieStore = await cookies()

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll() },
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

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="bg-rj-blue-600 border-b-4 border-rj-green-500 px-8 py-6 shadow-md flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Gestão do Programa de Capacitação</h1>
          <p className="text-rj-blue-100 font-medium text-sm mt-1">
            Upload de Aulas e Materiais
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

      <main className="flex-1 overflow-auto px-8 py-8 flex justify-center">
        <div className="w-full max-w-3xl">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-800">Nova Aula</h2>
            <p className="text-slate-500 mt-1">
              Faça o upload do arquivo de vídeo da gravação e do material de apoio (PPT/PDF). 
              Eles ficarão disponíveis automaticamente na área pública.
            </p>
          </div>
          
          <UploadForm />
          
        </div>
      </main>
    </div>
  )
}
