"use client"

import { useState, useRef } from 'react'
import { getUploadUrlsAction, saveLessonDataAction } from '@/app/actions/upload-lesson'
import toast from 'react-hot-toast'
import { ArrowUpTrayIcon, FilmIcon, DocumentTextIcon } from '@heroicons/react/24/outline'

export default function UploadForm() {
  const [loading, setLoading] = useState(false)
  const [progressMsg, setProgressMsg] = useState('')
  const formRef = useRef<HTMLFormElement>(null)

  const uploadDirectlyToS3 = async (file: File, presignedUrl: string) => {
    const res = await fetch(presignedUrl, {
      method: 'PUT',
      body: file,
      headers: {
        'Content-Type': file.type,
      },
    })
    if (!res.ok) throw new Error('Falha no upload do arquivo para o storage.')
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    
    const formData = new FormData(e.currentTarget)
    const title = formData.get('title') as string
    const description = formData.get('description') as string
    const videoFile = formData.get('videoFile') as File | null
    const materialTitle = formData.get('materialTitle') as string | null
    const materialFile = formData.get('materialFile') as File | null

    if (!title) {
      toast.error('O Título da Aula é obrigatório.')
      setLoading(false)
      return
    }

    const hasVideo = videoFile && videoFile.size > 0;
    const hasMaterial = materialFile && materialFile.size > 0;

    if (!hasVideo && !hasMaterial) {
      toast.error('Você deve enviar um Arquivo de Vídeo ou um Material de Apoio.')
      setLoading(false)
      return
    }

    const toastId = toast.loading('Iniciando upload...')
    
    try {
      let finalVideoUrl: string | null = null;
      if (hasVideo) {
        setProgressMsg('Preparando upload do vídeo...')
        const videoUrlsRes = await getUploadUrlsAction(videoFile!.name, videoFile!.type, 'lessons/videos')
        if ('error' in videoUrlsRes && videoUrlsRes.error) throw new Error(videoUrlsRes.error)
        if (!('presignedUrl' in videoUrlsRes) || !videoUrlsRes.presignedUrl) throw new Error('Erro ao gerar URL do vídeo')
        
        setProgressMsg('Enviando vídeo (isso pode demorar)...')
        await uploadDirectlyToS3(videoFile!, videoUrlsRes.presignedUrl)
        finalVideoUrl = videoUrlsRes.finalPublicUrl!
      }

      // 2. Upload Material (if exists)
      let finalMaterialUrl: string | null = null
      let matType: string | null = null

      if (materialFile && materialFile.size > 0 && materialTitle) {
        setProgressMsg('Preparando upload do material...')
        const matUrlsRes = await getUploadUrlsAction(materialFile.name, materialFile.type, 'lessons/materials')
        if ('error' in matUrlsRes && matUrlsRes.error) throw new Error(matUrlsRes.error)
        if (!('presignedUrl' in matUrlsRes) || !matUrlsRes.presignedUrl) throw new Error('Erro ao gerar URL do material')
        
        setProgressMsg('Enviando material de apoio...')
        await uploadDirectlyToS3(materialFile, matUrlsRes.presignedUrl)
        finalMaterialUrl = matUrlsRes.finalPublicUrl!
        matType = materialFile.name.split('.').pop()?.toUpperCase() || 'DOCUMENTO'
      }

      // 3. Salvar no Banco
      setProgressMsg('Salvando dados...')
      const result = await saveLessonDataAction({
        title,
        description,
        videoUrl: finalVideoUrl,
        materialTitle,
        materialUrl: finalMaterialUrl,
        materialType: matType
      })
      
      if (result?.error) {
        throw new Error(result.error)
      }

      toast.success('Aula publicada com sucesso!', { id: toastId })
      formRef.current?.reset()
      setProgressMsg('')
      
    } catch (err: any) {
      console.error(err)
      toast.error(err.message || 'Erro ao conectar com o servidor.', { id: toastId })
    } finally {
      setLoading(false)
      setProgressMsg('')
    }
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm max-w-3xl">
      <div className="space-y-6">
        
        {/* Seção da Aula */}
        <div className="pb-6 border-b border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-4">
            <FilmIcon className="w-5 h-5 text-rj-blue-500" />
            Dados da Gravação (Vídeo)
          </h3>
          
          <div className="grid grid-cols-1 gap-5">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5" htmlFor="title">
                Título da Aula *
              </label>
              <input
                id="title"
                name="title"
                type="text"
                required
                className="w-full rounded-xl border-slate-200 bg-slate-50 p-3 text-slate-900 focus:border-rj-blue-500 focus:outline-none focus:ring-2 focus:ring-rj-blue-500/20 transition-all shadow-sm"
                placeholder="Ex: Introdução à Cultura RioJunior"
              />
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5" htmlFor="description">
                Descrição
              </label>
              <textarea
                id="description"
                name="description"
                rows={3}
                className="w-full rounded-xl border-slate-200 bg-slate-50 p-3 text-slate-900 focus:border-rj-blue-500 focus:outline-none focus:ring-2 focus:ring-rj-blue-500/20 transition-all shadow-sm resize-none"
                placeholder="Breve resumo sobre o que será abordado..."
              ></textarea>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5" htmlFor="videoFile">
                Arquivo de Vídeo (.mp4, .webm) (Opcional)
              </label>
              <input
                id="videoFile"
                name="videoFile"
                type="file"
                accept="video/*"
                className="w-full rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 text-slate-700 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-bold file:bg-rj-blue-50 file:text-rj-blue-700 hover:file:bg-rj-blue-100 transition-all cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Seção do Material */}
        <div className="pt-2">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-4">
            <DocumentTextIcon className="w-5 h-5 text-rj-green-600" />
            Material de Apoio (Opcional)
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5" htmlFor="materialTitle">
                Nome do Material
              </label>
              <input
                id="materialTitle"
                name="materialTitle"
                type="text"
                className="w-full rounded-xl border-slate-200 bg-slate-50 p-3 text-slate-900 focus:border-rj-green-500 focus:outline-none focus:ring-2 focus:ring-rj-green-500/20 transition-all shadow-sm"
                placeholder="Ex: Slides da Apresentação"
              />
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5" htmlFor="materialFile">
                Arquivo (.pdf, .pptx)
              </label>
              <input
                id="materialFile"
                name="materialFile"
                type="file"
                accept=".pdf,.ppt,.pptx"
                className="w-full rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 text-slate-700 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-bold file:bg-rj-green-50 file:text-rj-green-700 hover:file:bg-rj-green-100 transition-all cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end items-center gap-4">
        {loading && <span className="text-sm font-bold text-slate-500 animate-pulse">{progressMsg}</span>}
        <button
          type="submit"
          disabled={loading}
          className="flex items-center gap-2 rounded-xl bg-rj-blue-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-rj-blue-600/20 hover:bg-rj-blue-700 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:-translate-y-0"
        >
          {loading ? (
            <span className="animate-pulse">Aguarde...</span>
          ) : (
            <>
              <ArrowUpTrayIcon className="w-5 h-5 stroke-2" />
              Publicar Aula
            </>
          )}
        </button>
      </div>
    </form>
  )
}
