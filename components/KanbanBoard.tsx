"use client"

import React, { useState, useEffect } from 'react'
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd'
import { EjCard, KanbanStatus } from '@/types/kanban'
import { ClockIcon, DocumentTextIcon, CheckCircleIcon } from '@heroicons/react/24/outline'
import clsx from 'clsx'
import { createBrowserClient } from '@supabase/ssr'
import IndicatorModal from './IndicatorModal'

const COLUMNS: KanbanStatus[] = [
  'Backlog dos Indicadores',
  'Em Construção',
  'Validação Interna',
  'Análise do Guardião',
  'Aprovado'
]

export default function KanbanBoard({ initialCards }: { initialCards: EjCard[] }) {
  const [cards, setCards] = useState<EjCard[]>(initialCards)
  const [isMounted, setIsMounted] = useState(false)
  const [selectedCard, setSelectedCard] = useState<EjCard | null>(null)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  const normalizeEixo = (eixo: string | undefined | null) => {
    if (!eixo) return ''
    const e = eixo.trim()
    if (/soluç(ão|ões)\s+e\s+modelo\s+de\s+negócio(s)?/i.test(e)) {
      return 'Soluções e Modelo de Negócio'
    }
    return e
  }

  const devEixosMap = new Map<string, string>()
  const eixosPadrao = ['Time e Cultura', 'Gestão e Operações', 'Soluções e Modelo de Negócio', 'Vendas e Mercado']
  eixosPadrao.forEach(e => devEixosMap.set(e.toLowerCase(), e))

  initialCards.forEach(c => {
    if (c.indicators.pilar === 'Desenvolvimento' && c.indicators.eixo) {
      const eixoNormalizado = normalizeEixo(c.indicators.eixo as string)
      const key = eixoNormalizado.toLowerCase()
      if (!devEixosMap.has(key)) {
        devEixosMap.set(key, eixoNormalizado)
      }
    }
  })

  const devEixos = Array.from(devEixosMap.values())

  const allTabs = ['Panorama Geral', 'Regulamentação', ...devEixos]
  const [activeTab, setActiveTab] = useState(allTabs[0])

  const filteredCards = cards.filter(c => {
    if (!c.indicators) return false 

    if (activeTab === 'Panorama Geral') {
      return true
    } else if (activeTab === 'Regulamentação') {
      return c.indicators.pilar?.trim() === 'Regulamentação'
    } else {
      const eixoNormalizado = normalizeEixo(c.indicators.eixo).toLowerCase()
      return c.indicators.pilar?.trim() === 'Desenvolvimento' &&
        eixoNormalizado === activeTab.trim().toLowerCase()
    }
  })

  const essenciaisInTab = filteredCards.filter(c => c.indicators?.tipo === 'Essencial')
  const totalEssenciaisInTab = essenciaisInTab.length
  const approvedEssenciaisInTab = essenciaisInTab.filter(c => c.status === 'Aprovado').length
  
  const totalCardsInTab = filteredCards.length
  const approvedCardsInTab = filteredCards.filter(c => c.status === 'Aprovado').length
  
  const progressPercentage = totalEssenciaisInTab > 0
    ? Math.round((approvedEssenciaisInTab / totalEssenciaisInTab) * 100)
    : (totalCardsInTab === 0 ? 0 : Math.round((approvedCardsInTab / totalCardsInTab) * 100))

  const getCardsByStatus = (status: KanbanStatus) => {
    return filteredCards.filter(c => c.status === status)
  }

  const onDragEnd = async (result: DropResult) => {
    const { source, destination, draggableId } = result

    if (!destination) return
    if (source.droppableId === destination.droppableId && source.index === destination.index) return

    const newStatus = destination.droppableId as KanbanStatus

    setCards(prev => prev.map(c =>
      c.id === draggableId ? { ...c, status: newStatus } : c
    ))

    try {
      const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      )

      const { error } = await supabase
        .from('ej_cards')
        .update({ status: newStatus })
        .eq('id', draggableId)

      if (error) {
        console.error('Falha ao atualizar status:', error)
        setCards(initialCards) 
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleCardClick = (card: EjCard) => {
    setSelectedCard(card)
  }

  const closeIndicatorModal = () => {
    setSelectedCard(null)
  }

  const handleStatusUpdate = (cardId: string, newStatus: string) => {
    setCards(prev => prev.map(c =>
      c.id === cardId ? { ...c, status: newStatus as KanbanStatus } : c
    ))
  }

  const handlePrazoUpdate = (cardId: string, newPrazo: string | null) => {
    setCards(prev => prev.map(c =>
      c.id === cardId ? { ...c, prazo_interno: newPrazo } : c
    ))
  }

  const handleChecklistUpdate = (cardId: string, newChecklist: Record<string, boolean>) => {
    setCards(prev => prev.map(c =>
      c.id === cardId ? { ...c, checklist_status: newChecklist } : c
    ))
  }

  if (!isMounted) return null

  return (
    <div className="flex flex-col space-y-6">
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col space-y-5">
        <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-hide -mx-1 px-1">
          {allTabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={clsx(
                "px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-all duration-200",
                activeTab === tab
                  ? "bg-slate-900 text-white shadow-md shadow-slate-900/10"
                  : "bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100 hover:text-slate-800"
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex-1">
            <div className="flex justify-between items-end text-sm font-semibold mb-2">
              <span className="text-slate-700">Progresso de Conclusão ({activeTab})</span>
              <span className="text-slate-900 text-lg">{progressPercentage}% <span className="text-slate-500 font-medium text-sm">({approvedCardsInTab}/{totalCardsInTab})</span></span>
            </div>
            <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden flex shadow-inner">
              <div
                className={clsx(
                  "h-full rounded-full transition-all duration-700 ease-out",
                  progressPercentage === 100 ? "bg-rj-green" : "bg-rj-blue"
                )}
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {activeTab === 'Panorama Geral' ? (
        <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 shadow-inner w-full mb-8">
          <h2 className="text-xl font-extrabold text-slate-800 mb-6 flex items-center gap-2">
            <span className="text-2xl">📊</span> Visão Macro da Federação
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {['Regulamentação', ...devEixos].map(eixo => {
              const cardsForEixo = cards.filter(c => {
                if (!c.indicators) return false;
                if (eixo === 'Regulamentação') {
                  return c.indicators.pilar?.trim() === 'Regulamentação';
                } else {
                  return c.indicators.pilar?.trim() === 'Desenvolvimento' && 
                         normalizeEixo(c.indicators.eixo).toLowerCase() === eixo.toLowerCase();
                }
              });
              
              const aprovados = cardsForEixo.filter(c => c.status === 'Aprovado').length;
              const essenciaisForEixo = cardsForEixo.filter(c => c.indicators?.tipo === 'Essencial');
              const essenciaisAprovados = essenciaisForEixo.filter(c => c.status === 'Aprovado').length;
              
              const isComplete = essenciaisForEixo.length > 0
                ? essenciaisAprovados === essenciaisForEixo.length
                : (aprovados === cardsForEixo.length && cardsForEixo.length > 0);
              
              return (
                <div key={eixo} className={clsx(
                  "border rounded-xl p-5 shadow-sm transition-shadow",
                  isComplete
                    ? "bg-emerald-50/40 border-emerald-200"
                    : "bg-white border-slate-200"
                )}>
                  <div className={clsx(
                    "flex items-center justify-between mb-4 border-b pb-3",
                    isComplete ? "border-emerald-100" : "border-slate-100"
                  )}>
                    <h3 className={clsx(
                      "font-bold text-sm tracking-tight",
                      isComplete ? "text-emerald-900" : "text-slate-800"
                    )}>{eixo}</h3>
                    <span className={clsx(
                      "text-xs font-bold px-2.5 py-1 rounded-full",
                      isComplete
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-slate-100 text-slate-600 border border-slate-200/50"
                    )}>
                      {aprovados}/{cardsForEixo.length}
                    </span>
                  </div>
                  <div className="space-y-4">
                    {['Essencial', 'Complementar'].map(tipo => {
                      const cardsList = cardsForEixo.filter(c => c.indicators?.tipo === tipo);
                      if (cardsList.length === 0) return null;
                      
                      return (
                        <div key={tipo}>
                          <h4 className={clsx(
                            "text-[11px] font-bold uppercase tracking-wider mb-3 flex items-center gap-2 border-b pb-1",
                            isComplete ? "text-emerald-800/80 border-emerald-100/50" : "text-slate-500 border-slate-100"
                          )}>
                            <span className="opacity-80">{tipo === 'Essencial' ? '🔸' : '🔹'}</span> {tipo === 'Essencial' ? 'Essenciais' : 'Complementares'}
                            <span className={clsx(
                              "px-1.5 py-0.5 rounded text-[10px] ml-auto font-medium",
                              isComplete ? "bg-emerald-100/80 text-emerald-700" : "bg-slate-100 text-slate-500"
                            )}>
                              {cardsList.filter(c => c.status === 'Aprovado').length}/{cardsList.length}
                            </span>
                          </h4>
                          <ul className="space-y-2.5 pl-1">
                            {cardsList.map(card => {
                              const isApproved = card.status === 'Aprovado';
                              return (
                                <li key={card.id} className="flex gap-2.5 text-sm group cursor-pointer" onClick={() => handleCardClick(card)}>
                                  {isApproved ? (
                                    <CheckCircleIcon className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                                  ) : (
                                    <div className="w-3.5 h-3.5 rounded-full border-2 border-slate-300 flex-shrink-0 mt-1 group-hover:border-slate-400 transition-colors"></div>
                                  )}
                                  <span className={clsx(
                                    "transition-colors leading-snug text-[13px]",
                                    isApproved 
                                      ? (isComplete ? "line-through text-emerald-700/60 hover:text-emerald-700" : "line-through text-slate-400/80 hover:text-slate-500")
                                      : "text-slate-700 font-medium hover:text-rj-blue-600"
                                  )}>
                                    {card.indicators?.titulo}
                                  </span>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      )
                    })}
                    {cardsForEixo.length === 0 && (
                      <p className="text-sm text-slate-400 italic">Nenhum indicador encontrado</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="flex space-x-5 overflow-x-auto pb-4 flex-1">
          {COLUMNS.map(column => (
            <div key={column} className="flex-shrink-0 w-[300px] flex flex-col bg-slate-50/50 border border-slate-200 rounded-2xl p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-slate-700 text-sm tracking-tight">{column}</h3>
                <span className="bg-white border border-slate-200 text-slate-600 text-xs font-bold px-2.5 py-1 rounded-full shadow-sm">
                  {getCardsByStatus(column).length}
                </span>
              </div>

              <Droppable droppableId={column}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={clsx(
                      "flex-1 flex flex-col gap-3 min-h-[150px] transition-colors rounded-xl",
                      snapshot.isDraggingOver && "bg-slate-200/50 ring-2 ring-slate-200 ring-inset"
                    )}
                  >
                    {getCardsByStatus(column).map((card, index) => (
                      <Draggable key={card.id} draggableId={card.id} index={index}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            onClick={() => handleCardClick(card)}
                            className={clsx(
                              "bg-white p-4 rounded-xl border transition-all duration-200 flex flex-col relative cursor-pointer focus:outline-none focus:ring-2 focus:ring-rj-blue-500",
                              snapshot.isDragging
                                ? "border-rj-blue-500 shadow-xl shadow-rj-blue-900/10 rotate-[2deg] scale-105 z-50 ring-1 ring-rj-blue-500"
                                : "border-slate-200 shadow-sm hover:border-rj-blue-300 hover:shadow-md"
                            )}
                          >
                            <div className="flex items-start justify-between mb-3">
                              <span className={clsx(
                                "text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider",
                                card.indicators.tipo === 'Essencial'
                                  ? "bg-amber-100/80 text-amber-800"
                                  : "bg-indigo-100/80 text-indigo-800"
                              )}>
                                {card.indicators.tipo}
                              </span>
                              {card.status === 'Aprovado' && (
                                <CheckCircleIcon className="w-5 h-5 text-rj-green-600" />
                              )}
                            </div>

                            <h4 className="font-bold text-slate-800 text-[13px] leading-snug mb-2">
                              {card.indicators.titulo}
                            </h4>

                            {card.indicators.descricao && (
                              <p className="text-[11px] text-slate-500 line-clamp-2 mb-4 leading-relaxed font-medium">
                                {card.indicators.descricao}
                              </p>
                            )}

                            <div className="flex items-center justify-between text-xs mt-auto pt-3 border-t border-slate-100">
                              {card.prazo_interno ? (
                                <div className="flex items-center text-orange-600 font-semibold text-[11px]">
                                  <ClockIcon className="w-3.5 h-3.5 mr-1.5" />
                                  {new Date(card.prazo_interno).toLocaleDateString('pt-BR')}
                                </div>
                              ) : (
                                <span className="text-slate-400 font-medium text-[11px]">Sem prazo interno</span>
                              )}

                              {card.indicators.link_apoio && (
                                <a
                                  href={card.indicators?.link_apoio}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-rj-blue-600 hover:text-rj-blue-800 gap-4 bg-rj-blue-50 hover:bg-rj-blue-100 p-1.5 rounded-lg transition-colors"
                                  onClick={(e) => e.stopPropagation()}
                                  title="Ver Material de Apoio"
                                >
                                  <DocumentTextIcon className="w-4 h-4" />
                                </a>
                              )}
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
        </DragDropContext>
      )}
      <IndicatorModal
        card={selectedCard}
        isOpen={!!selectedCard}
        onClose={closeIndicatorModal}
        onStatusUpdate={handleStatusUpdate}
        onPrazoUpdate={handlePrazoUpdate}
        onChecklistUpdate={handleChecklistUpdate}
      />
    </div>
  )
}
