"use client"

import { useRouter } from 'next/navigation'

type Ej = {
  id: string
  nome: string
}

export default function EjSelector({ ejs, activeEjId }: { ejs: Ej[], activeEjId: string }) {
  const router = useRouter()

  return (
    <div className="flex items-center gap-3">
      <label htmlFor="ej-select" className="text-sm w-full font-semibold text-slate-200">
        Selecionar EJ:
      </label>
      <select
        id="ej-select"
        value={activeEjId}
        onChange={(e) => {
          if (e.target.value) {
            router.push(`/gerenciamento?ej_id=${e.target.value}`)
          }
        }}
        className="block w-full min-w-[280px] rounded-lg border-0 py-2.5 pl-4 pr-10 text-slate-900 ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-indigo-600 sm:text-sm sm:leading-6 shadow-sm bg-white cursor-pointer"
      >
        <option value="all">📊 Visão da Rede (Corrida de Federação)</option>
        <option value="" disabled>--- Empresas Juniores ---</option>
        {ejs.map((ej) => (
          <option key={ej.id} value={ej.id}>
            {ej.nome}
          </option>
        ))}
      </select>
    </div>
  )
}
