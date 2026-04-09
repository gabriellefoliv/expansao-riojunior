"use client"

import { Dialog, Transition } from '@headlessui/react'
import { Fragment, useState, useEffect } from 'react'
import { EjCard } from '@/types/kanban'
import ReactMarkdown from 'react-markdown'
import { getBrowserSupabaseClient } from '@/lib/supabase'
import { toast } from 'react-hot-toast'
import { XMarkIcon, CheckCircleIcon, CalendarIcon } from '@heroicons/react/24/outline'

const markdownComponents = {
  a: ({ node, ...props }: any) => (
    <a {...props} target="_blank" rel="noopener noreferrer" />
  ),
}

interface IndicatorModalProps {
  card: EjCard | null
  isOpen: boolean
  onClose: () => void
  onStatusUpdate: (cardId: string, newStatus: string) => void
  onPrazoUpdate?: (cardId: string, newPrazo: string | null) => void
  onChecklistUpdate?: (cardId: string, newChecklist: Record<string, boolean>) => void
}

export default function IndicatorModal({ card, isOpen, onClose, onStatusUpdate, onPrazoUpdate, onChecklistUpdate }: IndicatorModalProps) {
  const [isUpdating, setIsUpdating] = useState(false)
  const [isUpdatingPrazo, setIsUpdatingPrazo] = useState(false)
  const [localPrazo, setLocalPrazo] = useState<string>('')
  const [localChecklist, setLocalChecklist] = useState<Record<string, boolean>>({})
  const supabase = getBrowserSupabaseClient()

  useEffect(() => {
    if (card) {
      setLocalPrazo(card.prazo_interno ? card.prazo_interno.split('T')[0] : '')
      setLocalChecklist(card.checklist_status || {})
    }
  }, [card])

  if (!card) return null

  const indicator = card.indicators
  const showSendButton = card.status === 'Em Construção' || card.status === 'Validação Interna'

  const handleSendToGuardian = async () => {
    setIsUpdating(true)
    try {
      const newStatus = 'Análise do Guardião'

      const { error } = await supabase
        .from('ej_cards')
        .update({ status: newStatus })
        .eq('id', card.id)

      if (error) throw error

      onStatusUpdate(card.id, newStatus)
      toast.success('Enviado para análise com sucesso! 🚀')
      onClose()
    } catch (err: any) {
      console.error(err)
      toast.error('Erro ao enviar para o guardião. Tente novamente.')
    } finally {
      setIsUpdating(false)
    }
  }

  const handleSavePrazo = async () => {
    if (!card) return
    setIsUpdatingPrazo(true)
    try {
      const dbDate = localPrazo ? `${localPrazo}T00:00:00.000Z` : null // Garante timezone UTC ou envia Null

      const { error } = await supabase
        .from('ej_cards')
        .update({ prazo_interno: dbDate })
        .eq('id', card.id)

      if (error) throw error

      onPrazoUpdate?.(card.id, dbDate)
      toast.success('Prazo interno atualizado!')
    } catch (err: any) {
      console.error(err)
      toast.error('Erro ao definir o prazo.')
    } finally {
      setIsUpdatingPrazo(false)
    }
  }

  const toggleCheck = async (itemText: string) => {
    if (!card) return
    const newState = { ...localChecklist, [itemText]: !localChecklist[itemText] }
    setLocalChecklist(newState) // UI Otimista

    try {
      const { error } = await supabase
        .from('ej_cards')
        .update({ checklist_status: newState })
        .eq('id', card.id)

      if (error) throw error
      onChecklistUpdate?.(card.id, newState)
    } catch (err) {
      console.error(err)
      toast.error('Erro ao salvar progresso do checklist.')
      setLocalChecklist(localChecklist) // Reverte em caso de erro
    }
  }

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              enterTo="opacity-100 translate-y-0 sm:scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0 sm:scale-100"
              leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            >
              <Dialog.Panel className="relative transform overflow-hidden rounded-2xl bg-white text-left shadow-2xl transition-all sm:my-8 sm:w-full sm:max-w-2xl px-6 py-8">

                {/* Cabeçalho */}
                <div className="flex items-start justify-between border-b border-slate-100 pb-5 mb-6">
                  <div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold mb-3 ${indicator.tipo === 'Essencial' ? 'bg-rj-green-100 text-rj-green-800 ring-1 ring-rj-green-300' : 'bg-rj-blue-100 text-rj-blue-800 ring-1 ring-rj-blue-300'}`}>
                      {indicator.tipo}
                    </span>
                    <Dialog.Title as="h3" className="text-2xl font-bold leading-6 text-slate-800">
                      {indicator.titulo}
                    </Dialog.Title>
                    <p className="text-sm text-slate-500 mt-2 font-medium">Status Atual: <span className="text-rj-blue-600">{card.status}</span></p>
                  </div>
                  <button
                    onClick={onClose}
                    className="rounded-full p-1 hover:bg-slate-100 transition-colors"
                  >
                    <XMarkIcon className="h-6 w-6 text-slate-400" aria-hidden="true" />
                  </button>
                </div>

                {/* Conteúdo */}
                <div className="space-y-8">
                  {/* Prazo Interno */}
                  <section className="bg-orange-50/50 rounded-xl p-5 border border-orange-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h4 className="text-sm font-bold text-orange-800 flex items-center gap-1.5 mb-1">
                        <CalendarIcon className="w-4 h-4" />
                        Prazo Interno da EJ
                      </h4>
                      <p className="text-xs text-orange-600/80">Defina uma meta para a sua equipe concluir este indicador.</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <input
                        type="date"
                        value={localPrazo}
                        onChange={(e) => setLocalPrazo(e.target.value)}
                        className="text-sm border-orange-200 rounded-lg text-slate-700 bg-white shadow-sm focus:ring-orange-500 focus:border-orange-500 px-3 py-2"
                      />
                      <button
                        onClick={handleSavePrazo}
                        disabled={isUpdatingPrazo || localPrazo === (card.prazo_interno ? card.prazo_interno.split('T')[0] : '')}
                        className="bg-rj-blue-600 hover:bg-rj-blue-700 text-white text-xs font-bold px-4 py-2.5 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm min-w-[70px]"
                      >
                        {isUpdatingPrazo ? '...' : 'Salvar'}
                      </button>
                    </div>
                  </section>

                  {/* Seção 1: O que é */}
                  <section className="bg-slate-50 rounded-xl p-5 border border-slate-100">
                    <h4 className="text-lg font-bold text-slate-800 mb-3 flex items-center gap-2">
                      📖 O que é
                    </h4>
                    <div className="prose prose-sm prose-slate max-w-none prose-p:leading-relaxed prose-a:text-indigo-600">
                      <ReactMarkdown components={markdownComponents}>{indicator.descricao || '*Nenhuma descrição fornecida.*'}</ReactMarkdown>
                    </div>
                  </section>

                  {/* Seção 2: Critérios de Aceite Interativa */}
                  <section className="bg-emerald-50/50 rounded-xl p-5 border border-emerald-100">
                    <h4 className="text-lg font-bold text-emerald-800 mb-4 flex items-center gap-2">
                      ✅ Critérios de Aceite
                    </h4>
                    <div className="space-y-3">
                      {(indicator.criterios_aceite || '').split('\n').map((line, i) => {
                        const match = line.match(/^-\s+\[(?:x|X| )?\]\s*(.*)/)
                        if (match) {
                          const textToRender = match[1].trim()
                          const isChecked = localChecklist[textToRender] || false
                          return (
                            <label key={i} className={`flex items-start gap-3 p-3 rounded-xl border transition-all cursor-pointer shadow-sm ${isChecked ? 'bg-rj-green-50/80 border-rj-green-200' : 'bg-white border-slate-200 hover:border-rj-green-300'}`}>
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => toggleCheck(textToRender)}
                                className="mt-1 w-4 h-4 text-rj-green-600 border-slate-300 rounded focus:ring-rj-green-500 cursor-pointer"
                              />
                              <div className={`prose prose-sm max-w-none leading-snug flex-1 ${isChecked ? 'text-rj-green-800 line-through opacity-70' : 'text-slate-700'}`}>
                                <ReactMarkdown components={markdownComponents}>{textToRender}</ReactMarkdown>
                              </div>
                            </label>
                          )
                        }
                        // Fallback para linhas que não são checkbox
                        return line.trim() ? (
                          <div key={i} className="prose prose-sm prose-emerald pl-2 text-slate-600">
                            <ReactMarkdown components={markdownComponents}>{line}</ReactMarkdown>
                          </div>
                        ) : null
                      })}
                      {!(indicator.criterios_aceite || '').trim() && (
                        <span className="text-sm text-slate-500 italic">*Nenhum critério definido.*</span>
                      )}
                    </div>
                  </section>

                  {/* Seção 3: Kit de Sobrevivência */}
                  <section className="bg-indigo-50/30 rounded-xl p-5 border border-indigo-100">
                    <h4 className="text-lg font-bold text-indigo-900 mb-3 flex items-center gap-2">
                      🧰 Links de Apoio
                    </h4>
                    <div className="prose prose-sm prose-indigo max-w-none prose-a:inline-flex prose-a:items-center prose-a:gap-2 prose-a:bg-white prose-a:px-4 prose-a:py-2 prose-a:rounded-lg prose-a:border prose-a:border-indigo-200 prose-a:text-indigo-700 prose-a:font-semibold prose-a:shadow-sm prose-a:no-underline [&_a:hover]:bg-indigo-50 [&_a:hover]:border-indigo-300">
                      <ReactMarkdown components={markdownComponents}>{indicator.link_apoio || '*Sem materiais de apoio.*'}</ReactMarkdown>
                    </div>
                  </section>
                </div>

                {/* Ação Principal */}
                {showSendButton && (
                  <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end">
                    <button
                      type="button"
                      onClick={handleSendToGuardian}
                      disabled={isUpdating}
                      className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-md hover:bg-indigo-700 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isUpdating ? (
                        <>Processando...</>
                      ) : (
                        <>
                          <CheckCircleIcon className="w-5 h-5" />
                          Finalizar e Enviar para o Guardião
                        </>
                      )}
                    </button>
                  </div>
                )}
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  )
}
