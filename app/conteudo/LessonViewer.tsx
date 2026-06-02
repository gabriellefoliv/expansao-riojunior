"use client"

import { useState } from 'react'
import { PlayCircleIcon, DocumentArrowDownIcon, Bars3Icon, XMarkIcon, ArrowRightOnRectangleIcon } from '@heroicons/react/24/outline'
import Image from 'next/image'
import Link from 'next/link'

type Material = {
  id: string
  title: string
  type: string
  url: string
  lessonId: string
}

type Lesson = {
  id: string
  title: string
  description: string
  videoUrl: string
  createdAt: string
  materials?: Material[]
}

export default function LessonViewer({ lessons }: { lessons: Lesson[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(lessons.length > 0 ? lessons[0].id : null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const activeLesson = lessons.find(l => l.id === selectedId)

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 w-72 bg-white border-r border-slate-200 z-30 transform transition-transform duration-300 ease-in-out ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} flex flex-col`}>
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            {/* <h2 className="text-xl font-extrabold text-rj-blue-600 tracking-tight">Capacitação</h2> */}
            <Image
              src="/rj-logo.png"
              alt="Logo RioJunior"
              width={200}
              height={200}
              className="mt-0"
            />
            <p className="text-xs font-bold text-rj-green-500 uppercase tracking-widest mt-1">Jornada de Conteúdo</p>
          </div>
          <button className="lg:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-lg" onClick={() => setSidebarOpen(false)}>
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {lessons.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-8">Nenhuma aula disponível ainda.</p>
          ) : (
            lessons.map((lesson) => (
              <button
                key={lesson.id}
                onClick={() => {
                  setSelectedId(lesson.id)
                  setSidebarOpen(false)
                }}
                className={`w-full text-left p-4 rounded-xl transition-all duration-200 flex items-start gap-3 ${selectedId === lesson.id
                  ? 'bg-rj-blue-50 border border-rj-blue-100 shadow-sm'
                  : 'hover:bg-slate-50 border border-transparent hover:border-slate-100'
                  }`}
              >
                <PlayCircleIcon className={`w-6 h-6 shrink-0 mt-0.5 ${selectedId === lesson.id ? 'text-rj-blue-600' : 'text-slate-400'}`} />
                <div>
                  <h3 className={`font-bold text-sm leading-snug ${selectedId === lesson.id ? 'text-rj-blue-900' : 'text-slate-700'}`}>
                    {lesson.title}
                  </h3>
                </div>
              </button>
            ))
          )}
        </div>

        <div className="p-4 border-t border-slate-100">
          <Link
            href="/"
            className="flex items-center justify-center gap-2 w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm py-3.5 px-4 rounded-xl transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
          >
            <ArrowRightOnRectangleIcon className="w-5 h-5" />
            Acessar Portal
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        <header className="bg-white border-b border-slate-200 p-4 flex items-center gap-4 lg:hidden">
          <button onClick={() => setSidebarOpen(true)} className="p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-lg">
            <Bars3Icon className="w-6 h-6" />
          </button>
          <h1 className="font-bold text-slate-800 truncate">
            {activeLesson?.title || 'Capacitação'}
          </h1>
        </header>

        <div className="flex-1 overflow-y-auto bg-slate-50 p-4 md:p-8">
          <div className="max-w-5xl mx-auto">
            {activeLesson ? (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">

                {activeLesson.videoUrl && (
                  <div className="bg-white rounded-2xl p-2 md:p-4 shadow-sm border border-slate-200">
                    <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden shadow-inner">
                      <video
                        key={activeLesson.videoUrl}
                        controls
                        className="w-full h-full object-contain"
                        poster="/video-placeholder.png"
                      >
                        <source src={activeLesson.videoUrl} type="video/mp4" />
                        <source src={activeLesson.videoUrl} type="video/webm" />
                        Seu navegador não suporta a tag de vídeo.
                      </video>
                    </div>
                  </div>
                )}

                <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-200">
                  <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
                    {activeLesson.title}
                  </h1>

                  {activeLesson.description && (
                    <p className="mt-4 text-slate-600 leading-relaxed text-lg">
                      {activeLesson.description}
                    </p>
                  )}

                  {activeLesson.materials && activeLesson.materials.length > 0 && (
                    <div className="mt-8 pt-8 border-t border-slate-100">
                      <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <DocumentArrowDownIcon className="w-5 h-5 text-rj-green-600" />
                        Material de Apoio
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {activeLesson.materials.map(mat => (
                          <a
                            key={mat.id}
                            href={mat.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-rj-green-50 hover:border-rj-green-200 transition-all shadow-sm"
                          >
                            <div className="flex items-center gap-3 overflow-hidden">
                              <div className="bg-white p-2 rounded-lg shadow-sm border border-slate-100 group-hover:border-rj-green-200 transition-colors">
                                <DocumentArrowDownIcon className="w-6 h-6 text-slate-400 group-hover:text-rj-green-600 transition-colors" />
                              </div>
                              <span className="font-semibold text-sm text-slate-700 group-hover:text-rj-green-800 truncate">
                                {mat.title}
                              </span>
                            </div>
                            <span className="text-xs font-bold bg-white px-2 py-1 rounded text-slate-400 border border-slate-100 group-hover:border-rj-green-200 group-hover:text-rj-green-600 transition-colors">
                              {mat.type}
                            </span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-[60vh] text-center">
                <div className="bg-white p-8 rounded-full shadow-sm border border-slate-100 mb-6">
                  <PlayCircleIcon className="w-16 h-16 text-slate-200" />
                </div>
                <h2 className="text-2xl font-bold text-slate-700">Bem-vindo à Capacitação</h2>
                <p className="text-slate-500 mt-2 max-w-md">
                  Selecione uma aula no menu lateral para começar a assistir ao conteúdo preparado para você.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
