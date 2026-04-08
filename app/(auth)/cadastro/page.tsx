'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import Image from 'next/image'

export default function CadastroPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(null)

    const { error } = await supabase.auth.signUp({
      email,
      password,
    })

    if (error) {
      setError(error.message || 'Erro ao criar conta. Tente novamente.')
      setLoading(false)
    } else {
      setSuccess('Conta criada com sucesso! Você será redirecionado para o login.')
      setTimeout(() => {
        router.push('/')
      }, 3000)
    }
  }

  return (
    <div className="flex min-h-screen bg-white">
      <div className="hidden lg:flex w-1/2 bg-rj-blue-600 flex-col items-center justify-center relative overflow-hidden p-12">
        <div className="absolute inset-0 bg-gradient-to-br from-rj-blue-800 via-rj-blue-600 to-rj-blue-400 z-0 opacity-90"></div>

        <div className="absolute -top-32 -left-32 w-96 h-96 bg-rj-green-500 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-rj-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30"></div>

        <div className="relative flex flex-col justify-center items-center z-10 text-center text-white max-w-lg">
          <Image
            src="/puf_3.png"
            alt="Logo RioJunior"
            width={700}
            height={700}
          />
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-slate-50 relative">
        <div className="w-full max-w-sm">
          <div className="lg:hidden mb-10 text-center">
            <h1 className="text-4xl font-extrabold tracking-tight text-rj-blue-600 drop-shadow-sm">
              Expansão <span className="text-rj-green-500">Rio Júnior</span>
            </h1>
          </div>

          <div className="mb-8 text-left max-lg:text-center">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Criar Conta</h2>
            <p className="text-slate-500 mt-2 text-sm font-medium">Junte-se ao Portal de Expansão</p>
          </div>

          <form onSubmit={handleSignup} className="space-y-5">
            {error && (
              <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg border border-red-100 font-medium">
                {error}
              </div>
            )}

            {success && (
              <div className="bg-emerald-50 text-emerald-700 text-sm p-3 rounded-lg border border-emerald-100 font-medium">
                {success}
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
                minLength={6}
                className="w-full rounded-xl border-slate-200 bg-white p-3 text-slate-900 focus:border-rj-blue-500 focus:outline-none focus:ring-2 focus:ring-rj-blue-500/20 transition-all shadow-sm"
                placeholder="Min. 6 caracteres"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={loading || !!success}
              className="w-full rounded-xl bg-rj-blue-600 p-3.5 text-sm font-bold text-white shadow-lg shadow-rj-blue-600/20 hover:bg-rj-blue-700 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:-translate-y-0 mt-6"
            >
              {loading ? 'Criando conta...' : 'Cadastrar-se'}
            </button>
          </form>

          <div className="mt-8 text-center text-sm font-medium text-slate-500">
            Já tem uma conta?{' '}
            <Link href="/" className="text-rj-blue-600 hover:text-rj-blue-700 font-bold transition-colors">
              Faça login
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
