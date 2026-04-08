"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { linkUserToEj } from '@/app/actions/onboarding'

type Ej = { id: string; nome: string }

export default function OnboardingForm({ ejs }: { ejs: Ej[] }) {
  const [selectedEj, setSelectedEj] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedEj) {
      setError('Por favor, selecione uma Empresa Júnior.')
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await linkUserToEj(selectedEj)
      if (response && response.error) {
        setError(response.error)
      }
    } catch (err: any) {
      if (err.message === 'NEXT_REDIRECT') {
        throw err
      }
      setError('Erro de conexão. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col space-y-6">
      <div>
        <label htmlFor="ej-select" className="block text-sm font-semibold text-slate-700 mb-2">
          Selecione sua EJ
        </label>
        <select
          id="ej-select"
          value={selectedEj}
          onChange={(e) => setSelectedEj(e.target.value)}
          className="block w-full rounded-lg border-0 py-3 pl-4 pr-10 text-slate-900 ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-rj-blue-600 sm:text-sm shadow-sm bg-white"
        >
          <option value="" disabled>-- Clique para selecionar --</option>
          {ejs.map((ej) => (
            <option key={ej.id} value={ej.id}>{ej.nome}</option>
          ))}
        </select>
      </div>

      {error && <p className="text-red-500 text-sm font-medium">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-rj-blue-600 hover:bg-rj-blue-700 text-white font-bold py-3 px-4 rounded-lg transition-colors shadow-sm disabled:opacity-50"
      >
        {loading ? 'Vinculando...' : 'Acessar meu Portal'}
      </button>
    </form>
  )
}
