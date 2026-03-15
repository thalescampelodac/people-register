import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase'
import { validatePerson } from '@/lib/validations'

type Params = {
  params: Promise<{ id: string }>
}

export async function PUT(request: Request, { params }: Params) {
  try {
    const { id } = await params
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
      .neq('id', id)
      .maybeSingle()

    if (existing) {
      return NextResponse.json(
        {
          message: 'Já existe outro cadastro com esse CPF.',
          errors: { cpf: 'CPF já cadastrado em outro registro.' }
        },
        { status: 409 }
      )
    }

    const { error } = await supabase
      .from('people')
      .update(normalized)
      .eq('id', id)

    if (error) {
      return NextResponse.json(
        { message: 'Erro ao atualizar cadastro.' },
        { status: 500 }
      )
    }

    return NextResponse.json({ message: 'Cadastro atualizado com sucesso.' })
  } catch {
    return NextResponse.json(
      { message: 'Erro interno ao atualizar cadastro.' },
      { status: 500 }
    )
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const { id } = await params
    const supabase = getSupabaseAdmin()

    const { error } = await supabase
      .from('people')
      .delete()
      .eq('id', id)

    if (error) {
      return NextResponse.json(
        { message: 'Erro ao remover cadastro.' },
        { status: 500 }
      )
    }

    return NextResponse.json({ message: 'Cadastro removido com sucesso.' })
  } catch {
    return NextResponse.json(
      { message: 'Erro interno ao remover cadastro.' },
      { status: 500 }
    )
  }
}
