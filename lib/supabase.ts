import { createBrowserClient } from '@supabase/ssr'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Faltam variáveis de ambiente do Supabase (NEXT_PUBLIC_SUPABASE_URL ou NEXT_PUBLIC_SUPABASE_ANON_KEY).')
}

// Cliente base do Supabase (útil para Client Components)
// Retorna um Singleton automatizado para cookies do navegador
export const getBrowserSupabaseClient = () => createBrowserClient(supabaseUrl, supabaseAnonKey)

// Exportação legado em lazy init para não quebrar componentes existentes no Client
export const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey)
