import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase'
import { validatePerson } from '@/lib/validations'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const q = searchParams.get('q')?.trim() || ''

    const supabase = getSupabaseAdmin()

    let query = supabase
      .from('people')
      .select('*')
      .order('created_at', { ascending: false })

    if (q) {
      const digits = q.replace(/\D/g, '')
      query = query.or(`full_name.ilike.%${q}%,cpf.ilike.%${digits || q}%`)
    }

    const { data, error } = await query

    if (error) {
      return NextResponse.json(
        { message: 'Erro ao consultar registros.' },
        { status: 500 }
      )
    }

    return NextResponse.json({ people: data ?? [] })
  } catch {
    return NextResponse.json(
      { message: 'Erro interno ao listar registros.' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { valid, errors, normalized } = validatePerson(body)

    if (!valid) {
      return NextResponse.json(
        { message: 'Dados inválidos.', errors },
        { status: 400 }
      )
    }

    const supabase = getSupabaseAdmin()

    const { data: existing } = await supabase
      .from('people')
      .select('id')
      .eq('cpf', normalized.cpf)
      .maybeSingle()

    if (existing) {
      return NextResponse.json(
        {
          message: 'Já existe um cadastro com esse CPF.',
          errors: { cpf: 'CPF já cadastrado.' }
        },
        { status: 409 }
      )
    }

    const { error } = await supabase
      .from('people')
      .insert([normalized])

    if (error) {
      return NextResponse.json(
        { message: 'Erro ao salvar cadastro.' },
        { status: 500 }
      )
    }

    return NextResponse.json({ message: 'Cadastro realizado com sucesso.' })
  } catch {
    return NextResponse.json(
      { message: 'Erro interno ao processar o cadastro.' },
      { status: 500 }
    )
  }
}
