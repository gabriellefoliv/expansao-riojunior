"use server"

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { getPresignedUploadUrl } from '@/lib/s3'

export async function getUploadUrlsAction(fileName: string, fileType: string, folder: string) {
  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll() { return cookieStore.getAll() }, setAll() { } } }
  )

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Usuário não autenticado.' }

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'ADMIN') return { error: 'Permissão negada.' }

  try {
    const urls = await getPresignedUploadUrl(fileName, fileType, folder)
    return { success: true, ...urls }
  } catch (err: any) {
    console.error("Erro ao gerar presigned URL:", err);
    return { error: 'Falha ao gerar URL de upload.' }
  }
}

export async function saveLessonDataAction(data: {
  title: string
  description: string
  videoUrl?: string | null
  materialTitle?: string | null
  materialUrl?: string | null
  materialType?: string | null
}) {
  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll() { return cookieStore.getAll() }, setAll() { } } }
  )

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Usuário não autenticado.' }

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'ADMIN') return { error: 'Permissão negada.' }

  try {
    const { data: lessonData, error: lessonError } = await supabase
      .from('lesson')
      .insert({
        title: data.title,
        description: data.description,
        videoUrl: data.videoUrl || null,
        createdAt: new Date().toISOString()
      })
      .select('id')
      .single()

    if (lessonError) return { error: `Erro ao salvar a aula: ${lessonError.message}` }

    if (data.materialUrl && data.materialTitle) {
      const { error: materialError } = await supabase
        .from('material')
        .insert({
          title: data.materialTitle,
          type: data.materialType || 'DOCUMENTO',
          url: data.materialUrl,
          lessonId: lessonData.id,
          createdAt: new Date().toISOString()
        })
      if (materialError) return { error: `Aula salva, mas erro no material: ${materialError.message}` }
    }

    revalidatePath('/conteudo')
    return { success: true }
  } catch (err: any) {
    return { error: `Erro interno: ${err.message || 'Desconhecido'}` }
  }
}
