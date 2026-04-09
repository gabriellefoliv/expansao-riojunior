import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import OnboardingForm from './OnboardingForm'
import LogoutButton from '@/components/LogoutButton'

export default async function OnboardingPage() {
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
  if (!user) redirect('/')

  const { data: profile } = await supabase.from('profiles').select('ej_id, role').eq('id', user.id).single()
  if (profile?.role === 'ADMIN') redirect('/gerenciamento')
  if (profile?.ej_id) redirect('/portal')

  const { data: ejsList } = await supabase.from('ejs').select('id, nome').order('nome')
  const ejs = ejsList || []

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-6">
      <div className="absolute top-6 right-8">
        <LogoutButton />
      </div>
      <div className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-xl border border-slate-100">
        <h1 className="text-2xl font-extrabold text-slate-900 mb-2">Bem-vindo(a) ao Portal de Federação!</h1>
        <p className="text-slate-500 mb-8">
          Identificamos que você acabou de criar sua conta. Para darmos início, informe de qual Empresa Júnior você faz parte.
        </p>

        {ejs.length === 0 ? (
          <div className="p-4 bg-amber-50 text-amber-800 rounded-lg border border-amber-200">
            Nenhuma Empresa Júnior cadastrada no sistema. Fale com um Administrador.
          </div>
        ) : (
          <OnboardingForm ejs={ejs} />
        )}
      </div>
    </div>
  )
}
