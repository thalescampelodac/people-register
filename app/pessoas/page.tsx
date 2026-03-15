'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { maskCEP, maskCPF } from '@/lib/masks'

type Person = {
  id: string
  full_name: string
  cpf: string
  street: string
  number: string
  neighborhood: string
  city: string
  state: string
  zip_code: string
}

const emptyPerson: Person = {
  id: '',
  full_name: '',
  cpf: '',
  street: '',
  number: '',
  neighborhood: '',
  city: '',
  state: '',
  zip_code: '',
}

export default function PeoplePage() {
  const [people, setPeople] = useState<Person[]>([])
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<Person | null>(null)
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  async function loadPeople(search = query) {
    setLoading(true)
    const response = await fetch(`/api/people?q=${encodeURIComponent(search)}`)
    const data = await response.json()
    setPeople(data.people || [])
    setLoading(false)
  }

  useEffect(() => {
    loadPeople('')
  }, [])

  async function handleDelete(id: string) {
    const confirmed = window.confirm('Deseja realmente remover este cadastro?')
    if (!confirmed) return

    const response = await fetch(`/api/people/${id}`, {
      method: 'DELETE',
    })

    const data = await response.json()
    setMessage(data.message || '')
    await loadPeople()
  }

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault()
    if (!editing) return

    setErrors({})
    const response = await fetch(`/api/people/${editing.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editing),
    })

    const data = await response.json()

    if (!response.ok) {
      setErrors(data.errors || {})
      setMessage(data.message || 'Erro ao atualizar cadastro.')
      return
    }

    setMessage(data.message || 'Cadastro atualizado com sucesso.')
    setEditing(null)
    await loadPeople()
  }

  return (
    <main className="page-wrap">
      <div className="container py-4 py-md-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h1 className="h3 mb-0">Consulta de Pessoas</h1>
          <Link href="/" className="topbar-link">
            Novo cadastro
          </Link>
        </div>

        {message && (
          <div className={`alert ${Object.keys(errors).length ? 'alert-warning' : 'alert-info'}`}>
            {message}
          </div>
        )}

        <div className="card card-soft mb-4">
          <div className="card-body">
            <div className="row g-2">
              <div className="col-md-10">
                <input
                  className="form-control"
                  placeholder="Buscar por nome completo ou CPF"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                />
              </div>
              <div className="col-md-2 d-grid">
                <button className="btn btn-primary" onClick={() => loadPeople()}>
                  Buscar
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="card card-soft">
          <div className="card-body">
            <div className="table-responsive">
              <table className="table align-middle">
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th>CPF</th>
                    <th>Cidade</th>
                    <th>UF</th>
                    <th className="text-end">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {people.map(person => (
                    <tr key={person.id}>
                      <td>{person.full_name}</td>
                      <td>{maskCPF(person.cpf)}</td>
                      <td>{person.city}</td>
                      <td>{person.state}</td>
                      <td className="text-end">
                        <button
                          className="btn btn-sm btn-outline-secondary me-2"
                          onClick={() => {
                            setEditing(person)
                            setErrors({})
                            setMessage('')
                          }}
                        >
                          Editar
                        </button>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDelete(person.id)}
                        >
                          Remover
                        </button>
                      </td>
                    </tr>
                  ))}

                  {!loading && people.length === 0 && (
                    <tr>
                      <td colSpan={5} className="text-center text-muted py-4">
                        Nenhum registro encontrado.
                      </td>
                    </tr>
                  )}

                  {loading && (
                    <tr>
                      <td colSpan={5} className="text-center text-muted py-4">
                        Carregando...
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {editing && (
          <div className="card card-soft mt-4">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="h5 mb-0">Editar cadastro</h2>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => {
                    setEditing(null)
                    setErrors({})
                  }}
                >
                  Fechar
                </button>
              </div>

              <form onSubmit={handleUpdate} className="row g-3">
                <div className="col-12">
                  <label className="form-label">Nome completo</label>
                  <input
                    className={`form-control ${errors.full_name ? 'is-invalid' : ''}`}
                    value={editing.full_name}
                    onChange={e => setEditing({ ...editing, full_name: e.target.value })}
                  />
                  <div className="invalid-feedback">{errors.full_name}</div>
                </div>

                <div className="col-md-4">
                  <label className="form-label">CPF</label>
                  <input
                    className={`form-control ${errors.cpf ? 'is-invalid' : ''}`}
                    value={maskCPF(editing.cpf)}
                    onChange={e => setEditing({ ...editing, cpf: e.target.value })}
                  />
                  <div className="invalid-feedback">{errors.cpf}</div>
                </div>

                <div className="col-md-8">
                  <label className="form-label">Rua</label>
                  <input
                    className={`form-control ${errors.street ? 'is-invalid' : ''}`}
                    value={editing.street}
                    onChange={e => setEditing({ ...editing, street: e.target.value })}
                  />
                  <div className="invalid-feedback">{errors.street}</div>
                </div>

                <div className="col-md-3">
                  <label className="form-label">Número</label>
                  <input
                    className={`form-control ${errors.number ? 'is-invalid' : ''}`}
                    value={editing.number}
                    onChange={e => setEditing({ ...editing, number: e.target.value })}
                  />
                  <div className="invalid-feedback">{errors.number}</div>
                </div>

                <div className="col-md-5">
                  <label className="form-label">Bairro</label>
                  <input
                    className={`form-control ${errors.neighborhood ? 'is-invalid' : ''}`}
                    value={editing.neighborhood}
                    onChange={e => setEditing({ ...editing, neighborhood: e.target.value })}
                  />
                  <div className="invalid-feedback">{errors.neighborhood}</div>
                </div>

                <div className="col-md-4">
                  <label className="form-label">CEP</label>
                  <input
                    className={`form-control ${errors.zip_code ? 'is-invalid' : ''}`}
                    value={maskCEP(editing.zip_code)}
                    onChange={e => setEditing({ ...editing, zip_code: e.target.value })}
                  />
                  <div className="invalid-feedback">{errors.zip_code}</div>
                </div>

                <div className="col-md-6">
                  <label className="form-label">Cidade</label>
                  <input
                    className={`form-control ${errors.city ? 'is-invalid' : ''}`}
                    value={editing.city}
                    onChange={e => setEditing({ ...editing, city: e.target.value })}
                  />
                  <div className="invalid-feedback">{errors.city}</div>
                </div>

                <div className="col-md-2">
                  <label className="form-label">UF</label>
                  <input
                    className={`form-control ${errors.state ? 'is-invalid' : ''}`}
                    value={editing.state}
                    onChange={e =>
                      setEditing({
                        ...editing,
                        state: e.target.value.toUpperCase().slice(0, 2),
                      })
                    }
                  />
                  <div className="invalid-feedback">{errors.state}</div>
                </div>

                <div className="col-12 pt-2 d-flex gap-2">
                  <button className="btn btn-primary">Salvar alterações</button>
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setEditing(null)}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
