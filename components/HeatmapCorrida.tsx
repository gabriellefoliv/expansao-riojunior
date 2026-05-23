"use client"

import React, { useState, useMemo } from 'react'
import { createBrowserClient } from '@supabase/ssr'
import { EjCard, Ej } from '@/types/kanban'
import clsx from 'clsx'

interface HeatmapCorridaProps {
  initialEjs: Ej[]
  cards: EjCard[]
}

const EIXOS_PADRAO = ['Regulamentação', 'Time e Cultura', 'Gestão e Operações', 'Soluções e Modelo de Negócio', 'Vendas e Mercado']
const FATURAMENTO_META = 2500

export default function HeatmapCorrida({ initialEjs, cards }: HeatmapCorridaProps) {
  const [ejs, setEjs] = useState<Ej[]>(initialEjs)

  const normalizeEixo = (eixo: string | undefined | null) => {
    if (!eixo) return ''
    const e = eixo.trim()
    if (/soluç(ão|ões)\s+e\s+modelo\s+de\s+negócio(s)?/i.test(e)) {
      return 'Soluções e Modelo de Negócio'
    }
    return e
  }

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  const handleToggleEvento = async (ejId: string, currentValue: boolean) => {
    const newValue = !currentValue
    setEjs(prev => prev.map(ej => ej.id === ejId ? { ...ej, evento_presenca: newValue } : ej))

    const { error } = await supabase
      .from('ejs')
      .update({ evento_presenca: newValue })
      .eq('id', ejId)

    if (error) {
      console.error('Falha ao atualizar evento:', error)
      setEjs(initialEjs)
    }
  }

  const handleUpdateFaturamento = async (ejId: string, novoFaturamento: number) => {
    setEjs(prev => prev.map(ej => ej.id === ejId ? { ...ej, faturamento_atual: novoFaturamento } : ej))

    const { error } = await supabase
      .from('ejs')
      .update({ faturamento_atual: novoFaturamento })
      .eq('id', ejId)

    if (error) {
      console.error('Falha ao atualizar faturamento:', error)
      setEjs(initialEjs)
    }
  }

  const ejMetrics = useMemo(() => {
    return ejs.map(ej => {
      const ejCards = cards.filter(c => c.ej_id === ej.id)
      
      let totalAprovados = 0
      let totalCards = 0

      const colunas = EIXOS_PADRAO.map(eixo => {
        const cardsEixo = ejCards.filter(c => {
          if (!c.indicators) return false
          if (eixo === 'Regulamentação') {
            return c.indicators.pilar?.trim() === 'Regulamentação'
          } else {
            return c.indicators.pilar?.trim() === 'Desenvolvimento' && 
                   normalizeEixo(c.indicators.eixo).toLowerCase() === eixo.toLowerCase()
          }
        })

        const aprovados = cardsEixo.filter(c => c.status === 'Aprovado').length
        const total = cardsEixo.length
        
        const essenciaisEixo = cardsEixo.filter(c => c.indicators?.tipo === 'Essencial')
        const aprovadosEssenciais = essenciaisEixo.filter(c => c.status === 'Aprovado').length
        const totalEssenciais = essenciaisEixo.length
        
        totalAprovados += aprovados
        totalCards += total

        let status = 'red'
        if (total === 0) status = 'gray'
        else if (totalEssenciais > 0 && aprovadosEssenciais === totalEssenciais) status = 'green'
        else if (totalEssenciais === 0 && total > 0 && aprovados === total) status = 'green'
        else if (aprovados > 0) status = 'yellow'

        return {
          nome: eixo,
          aprovados,
          total,
          status
        }
      })

      const faturamentoAtual = ej.faturamento_atual || 0
      const eventoPresenca = ej.evento_presenca || false

      let pontos = totalCards > 0 ? (totalAprovados / totalCards) * 100 : 0
      if (eventoPresenca) pontos += 10
      if (faturamentoAtual >= FATURAMENTO_META) pontos += 10

      return {
        ...ej,
        colunas,
        totalAprovados,
        totalCards,
        pontos,
        faturamentoAtual,
        eventoPresenca
      }
    }).sort((a, b) => b.pontos - a.pontos)
  }, [ejs, cards])

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th scope="col" className="px-4 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider sticky left-0 bg-slate-50 z-10 w-48 shadow-[1px_0_0_0_#e2e8f0]">
                Empresa Júnior
              </th>
              {EIXOS_PADRAO.map(eixo => (
                <th key={eixo} scope="col" className="px-4 py-4 text-center text-xs font-bold text-slate-500 uppercase tracking-wider min-w-[120px]">
                  {eixo}
                </th>
              ))}
              <th scope="col" className="px-4 py-4 text-center text-xs font-bold text-slate-500 uppercase tracking-wider min-w-[100px]">
                Evento
              </th>
              <th scope="col" className="px-4 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider min-w-[200px]">
                Faturamento
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-100">
            {ejMetrics.map((ej, index) => {
              return (
                <tr key={ej.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-4 py-4 whitespace-nowrap sticky left-0 bg-white group-hover:bg-slate-50 transition-colors shadow-[1px_0_0_0_#e2e8f0] z-10">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-400 w-5">{index + 1}º</span>
                      <div className="text-sm font-bold text-slate-800 truncate max-w-[150px]" title={ej.nome}>{ej.nome}</div>
                    </div>
                  </td>

                  {ej.colunas.map(col => (
                    <td key={col.nome} className="px-4 py-4 whitespace-nowrap text-center">
                      {col.status === 'gray' ? (
                        <span className="text-xs text-slate-300">-</span>
                      ) : (
                        <div className={clsx(
                          "inline-flex items-center justify-center px-2.5 py-1 rounded-full text-xs font-bold border",
                          col.status === 'green' && "bg-emerald-100 text-emerald-800 border-emerald-200",
                          col.status === 'yellow' && "bg-amber-100 text-amber-800 border-amber-200",
                          col.status === 'red' && "bg-rose-100 text-rose-800 border-rose-200"
                        )}>
                          {col.aprovados}/{col.total}
                        </div>
                      )}
                    </td>
                  ))}

                  <td className="px-4 py-4 whitespace-nowrap text-center">
                    <button
                      onClick={() => handleToggleEvento(ej.id, ej.eventoPresenca)}
                      className={clsx(
                        "p-1.5 rounded-full transition-colors border",
                        ej.eventoPresenca 
                          ? "bg-emerald-100 border-emerald-200 text-emerald-600 hover:bg-emerald-200" 
                          : "bg-slate-100 border-slate-200 text-slate-400 hover:bg-slate-200"
                      )}
                      title="Marcar presença no evento"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </button>
                  </td>

                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-600">R$</span>
                        <input 
                          type="number"
                          className="w-20 text-right text-sm font-bold bg-transparent border-b border-slate-300 focus:border-rj-blue-500 focus:ring-0 p-0 hover:bg-slate-100 transition-colors"
                          value={ej.faturamentoAtual}
                          onChange={(e) => handleUpdateFaturamento(ej.id, Number(e.target.value))}
                          onFocus={(e) => e.target.select()}
                        />
                        <span className="text-xs font-medium text-slate-400">/ 2500</span>
                      </div>
                      
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden flex">
                        <div
                          className={clsx(
                            "h-full rounded-full transition-all duration-500",
                            ej.faturamentoAtual >= FATURAMENTO_META ? "bg-emerald-500" : 
                            ej.faturamentoAtual > 0 ? "bg-amber-400" : "bg-rose-400"
                          )}
                          style={{ width: `${Math.min((ej.faturamentoAtual / FATURAMENTO_META) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
