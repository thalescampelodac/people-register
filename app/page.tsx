'use client'

import Link from 'next/link'
import { useState } from 'react'
import { maskCEP, maskCPF } from '@/lib/masks'

type FormData = {
  full_name: string
  cpf: string
  street: string
  number: string
  neighborhood: string
  city: string
  state: string
  zip_code: string
}

const initialState: FormData = {
  full_name: '',
  cpf: '',
  street: '',
  number: '',
  neighborhood: '',
  city: '',
  state: '',
  zip_code: '',
}

export default function HomePage() {
  const [form, setForm] = useState<FormData>(initialState)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  function updateField(field: keyof FormData, value: string) {
    if (field === 'cpf') value = maskCPF(value)
    if (field === 'zip_code') value = maskCEP(value)
    if (field === 'state') value = value.toUpperCase().slice(0, 2)

    setForm(prev => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setMessage('')
    setErrors({})

    const response = await fetch('/api/people', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })

    const data = await response.json()

    if (!response.ok) {
      setErrors(data.errors || {})
      setMessage(data.message || 'Erro ao salvar cadastro.')
      setLoading(false)
      return
    }

    setMessage('Cadastro realizado com sucesso.')
    setForm(initialState)
    setLoading(false)
  }

  return (
    <main className="page-wrap">
      <div className="container py-4 py-md-5" style={{ maxWidth: 900 }}>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h1 className="h3 mb-0">Cadastro de Pessoas</h1>
          <Link href="/pessoas" className="topbar-link">
            Consultar cadastros
          </Link>
        </div>

        <div className="card card-soft">
          <div className="card-body p-4 p-md-5">
            <p className="text-muted mb-4">
              Preencha os dados abaixo. Todos os campos são obrigatórios.
            </p>

            {message && (
              <div className={`alert ${errors && Object.keys(errors).length ? 'alert-warning' : 'alert-success'}`}>
                {message}
              </div>
            )}

            <form onSubmit={handleSubmit} className="row g-3">
              <div className="col-12">
                <label className="form-label">Nome completo</label>
                <input
                  className={`form-control ${errors.full_name ? 'is-invalid' : ''}`}
                  value={form.full_name}
                  onChange={e => updateField('full_name', e.target.value)}
                />
                <div className="invalid-feedback">{errors.full_name}</div>
              </div>

              <div className="col-md-4">
                <label className="form-label">CPF</label>
                <input
                  className={`form-control ${errors.cpf ? 'is-invalid' : ''}`}
                  value={form.cpf}
                  onChange={e => updateField('cpf', e.target.value)}
                />
                <div className="invalid-feedback">{errors.cpf}</div>
              </div>

              <div className="col-md-8">
                <label className="form-label">Rua</label>
                <input
                  className={`form-control ${errors.street ? 'is-invalid' : ''}`}
                  value={form.street}
                  onChange={e => updateField('street', e.target.value)}
                />
                <div className="invalid-feedback">{errors.street}</div>
              </div>

              <div className="col-md-3">
                <label className="form-label">Número</label>
                <input
                  className={`form-control ${errors.number ? 'is-invalid' : ''}`}
                  value={form.number}
                  onChange={e => updateField('number', e.target.value)}
                />
                <div className="invalid-feedback">{errors.number}</div>
              </div>

              <div className="col-md-5">
                <label className="form-label">Bairro</label>
                <input
                  className={`form-control ${errors.neighborhood ? 'is-invalid' : ''}`}
                  value={form.neighborhood}
                  onChange={e => updateField('neighborhood', e.target.value)}
                />
                <div className="invalid-feedback">{errors.neighborhood}</div>
              </div>

              <div className="col-md-4">
                <label className="form-label">CEP</label>
                <input
                  className={`form-control ${errors.zip_code ? 'is-invalid' : ''}`}
                  value={form.zip_code}
                  onChange={e => updateField('zip_code', e.target.value)}
                />
                <div className="invalid-feedback">{errors.zip_code}</div>
              </div>

              <div className="col-md-6">
                <label className="form-label">Cidade</label>
                <input
                  className={`form-control ${errors.city ? 'is-invalid' : ''}`}
                  value={form.city}
                  onChange={e => updateField('city', e.target.value)}
                />
                <div className="invalid-feedback">{errors.city}</div>
              </div>

              <div className="col-md-2">
                <label className="form-label">UF</label>
                <input
                  className={`form-control ${errors.state ? 'is-invalid' : ''}`}
                  value={form.state}
                  onChange={e => updateField('state', e.target.value)}
                />
                <div className="invalid-feedback">{errors.state}</div>
              </div>

              <div className="col-12 pt-2">
                <button className="btn btn-primary px-4" disabled={loading}>
                  {loading ? 'Salvando...' : 'Salvar cadastro'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </main>
  )
}
