"use client"

import { useRouter } from 'next/navigation'
import { getBrowserSupabaseClient } from '@/lib/supabase'

export default function LogoutButton({ variant = 'light' }: { variant?: 'light' | 'dark' }) {
  const router = useRouter()
  const supabase = getBrowserSupabaseClient()

  const handleLogout = async () => {
    // Comunica com a API do Supabase para encerrar a sessão e limpar cookies do navegador
    await supabase.auth.signOut()
    
    // Força o router a atualizar e jogar para o Login
    router.refresh()
    router.push('/')
  }

  const defaultClasses = "text-sm font-bold transition-colors px-3 py-1.5 rounded-lg border ml-2"
  const variantClasses = variant === 'dark' 
    ? "text-rj-blue-100 border-transparent hover:border-red-400/50 hover:bg-red-500/20 hover:text-white"
    : "text-slate-500 hover:text-red-600 border-transparent hover:border-red-200 hover:bg-red-50"

  return (
    <button
      onClick={handleLogout}
      className={`${defaultClasses} ${variantClasses}`}
      title="Sair da Conta"
    >
      Sair
    </button>
  )
}
