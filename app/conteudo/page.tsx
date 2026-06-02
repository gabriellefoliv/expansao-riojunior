import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import LessonViewer from './LessonViewer'

export const dynamic = 'force-dynamic'

export default async function ConteudoPage() {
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

  const { data: rawLessons, error: errLessons } = await supabase
    .from('lesson')
    .select('*')
    .order('createdAt', { ascending: true })

  const { data: rawMaterials, error: errMaterials } = await supabase
    .from('material')
    .select('*')

  if (errLessons) console.error("Erro ao buscar lessons:", errLessons)
  if (errMaterials) console.error("Erro ao buscar materials:", errMaterials)

  const lessons = rawLessons || []
  const materials = rawMaterials || []

  const lessonsWithMaterials = lessons.map(lesson => {
    return {
      ...lesson,
      materials: materials.filter(mat => String(mat.lessonId) === String(lesson.id))
    }
  })

  return <LessonViewer lessons={lessonsWithMaterials} />
}