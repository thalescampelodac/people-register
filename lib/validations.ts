export type PersonInput = {
  full_name: string
  cpf: string
  street: string
  number: string
  neighborhood: string
  city: string
  state: string
  zip_code: string
}

export function onlyDigits(value: string) {
  return value.replace(/\D/g, '')
}

export function isValidCPF(cpf: string) {
  const clean = onlyDigits(cpf)

  if (clean.length !== 11) return false
  if (/^(\d)\1+$/.test(clean)) return false

  let sum = 0
  for (let i = 0; i < 9; i++) {
    sum += Number(clean[i]) * (10 - i)
  }

  let firstDigit = (sum * 10) % 11
  if (firstDigit === 10) firstDigit = 0
  if (firstDigit !== Number(clean[9])) return false

  sum = 0
  for (let i = 0; i < 10; i++) {
    sum += Number(clean[i]) * (11 - i)
  }

  let secondDigit = (sum * 10) % 11
  if (secondDigit === 10) secondDigit = 0
  if (secondDigit !== Number(clean[10])) return false

  return true
}

export function validatePerson(data: PersonInput) {
  const errors: Record<string, string> = {}

  if (!data.full_name?.trim() || data.full_name.trim().length < 5) {
    errors.full_name = 'Informe o nome completo.'
  }

  const cpf = onlyDigits(data.cpf)
  if (!cpf) {
    errors.cpf = 'CPF é obrigatório.'
  } else if (!isValidCPF(cpf)) {
    errors.cpf = 'CPF inválido.'
  }

  if (!data.street?.trim()) errors.street = 'Rua é obrigatória.'
  if (!data.number?.trim()) errors.number = 'Número é obrigatório.'
  if (!data.neighborhood?.trim()) errors.neighborhood = 'Bairro é obrigatório.'
  if (!data.city?.trim()) errors.city = 'Cidade é obrigatória.'

  const state = data.state?.trim().toUpperCase()
  if (!state || state.length !== 2) {
    errors.state = 'UF inválida.'
  }

  const zip = onlyDigits(data.zip_code)
  if (!zip || zip.length !== 8) {
    errors.zip_code = 'CEP inválido.'
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    normalized: {
      full_name: data.full_name.trim(),
      cpf,
      street: data.street.trim(),
      number: data.number.trim(),
      neighborhood: data.neighborhood.trim(),
      city: data.city.trim(),
      state,
      zip_code: zip,
    }
  }
}
