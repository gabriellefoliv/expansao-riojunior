'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import Image from 'next/image'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        setError(error.message || 'Credenciais inválidas. Verifique seu e-mail e senha.')
        setLoading(false)
      } else {
        router.push('/portal')
        router.refresh()
      }
    } catch (err: any) {
      console.error(err)
      setError('Erro de conexão. Verifique se a sua URL do Supabase no .env está correta.')
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen bg-white">
      <div className="hidden lg:flex w-1/2 bg-rj-blue-600 flex-col items-center justify-center relative overflow-hidden p-12">
        <div className="absolute inset-0 bg-gradient-to-br from-rj-blue-800 via-rj-blue-600 to-rj-blue-400 z-0 opacity-90"></div>

        <div className="absolute -top-32 -left-32 w-96 h-96 bg-rj-green-500 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-rj-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30"></div>

        <div className="relative flex flex-col justify-center items-center z-10 text-center text-white max-w-lg">
          {/* <h1 className="text-5xl font-extrabold mb-6 tracking-tight drop-shadow-md">
            Expansão <span className="text-rj-green">RioJunior</span>
          </h1> */}
          <Image
            src="/puf_3.png"
            alt="Logo RioJunior"
            width={700}
            height={700}
          />
        </div>
      </div>

      {/* Direita: Formulário */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-slate-50 relative">
        <div className="w-full max-w-sm">
          {/* Logo mobile */}
          <div className="lg:hidden mb-10 text-center">
            <h1 className="text-4xl font-extrabold tracking-tight text-rj-blue-600 drop-shadow-sm">
              Expansão <span className="text-rj-green-500">Rio Júnior</span>
            </h1>
          </div>

          <div className="mb-8 text-left max-lg:text-center">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Acesse sua conta</h2>
            <p className="text-slate-500 mt-2 text-sm font-medium">Insira suas credenciais institucionais para continuar</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            {error && (
              <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg border border-red-100 font-medium">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5" htmlFor="email">
                E-mail Institucional
              </label>
              <input
                id="email"
                type="email"
                required
                className="w-full rounded-xl border-slate-200 bg-white p-3 text-slate-900 focus:border-rj-blue-500 focus:outline-none focus:ring-2 focus:ring-rj-blue-500/20 transition-all shadow-sm"
                placeholder="seuemail@ej.com.br"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5" htmlFor="password">
                Senha
              </label>
              <input
                id="password"
                type="password"
                required
                className="w-full rounded-xl border-slate-200 bg-white p-3 text-slate-900 focus:border-rj-blue-500 focus:outline-none focus:ring-2 focus:ring-rj-blue-500/20 transition-all shadow-sm"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-rj-blue-600 p-3.5 text-sm font-bold text-white shadow-lg shadow-rj-blue-600/20 hover:bg-rj-blue-700 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:-translate-y-0 mt-6"
            >
              {loading ? 'Autenticando...' : 'Acessar o Portal'}
            </button>
          </form>

          <div className="mt-8 text-center text-sm font-medium text-slate-500 space-y-4">
            <div>
              Não tem uma conta?{' '}
              <Link href="/cadastro" className="text-rj-blue-600 hover:text-rj-blue-700 font-bold transition-colors">
                Cadastre-se
              </Link>
            </div>
            <div className="pt-4 border-t border-slate-200">
              <Link
                href="/conteudo"
                className="inline-flex items-center gap-2 text-slate-600 hover:text-rj-green-600 font-bold transition-colors"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5" />
                </svg>
                Acessar Jornada de Conteúdo
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
