"use server"

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function linkUserToEj(ejId: string) {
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
    return { error: 'Usuário não autenticado.' }
  }

  const { data: profile } = await supabase.from('profiles').select('id').eq('id', user.id).maybeSingle()

  if (!profile) {
    const { error: insertError } = await supabase.from('profiles').insert({ id: user.id, ej_id: ejId, role: 'EJ_USER' })
    if (insertError) {
      console.error('Erro de permissão no INSERT:', insertError)
      return { error: `Erro do Banco (Insert): ${insertError.message}` }
    }
  } else {
    const { error: updateError } = await supabase.from('profiles').update({ ej_id: ejId }).eq('id', user.id)
    if (updateError) {
      console.error('Erro de permissão no UPDATE:', updateError)
      return { error: `Erro do Banco (Update): ${updateError.message}` }
    }
  }

  revalidatePath('/portal')
  redirect('/portal')
}
