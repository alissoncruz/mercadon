import { MedusaError } from "@medusajs/framework/utils"

export type PixCharge = {
  id: string
  external_id: string
  amount_cents: number
  currency: string
  status: string
  qr_code: string
  qr_code_base64: string
  provider_payment_id: string
  expires_at: string
}

export type CreatePixChargeInput = {
  external_id: string
  amount_cents: number
  currency: string
  description: string
  payer_email: string
}

const trimSlash = (value: string) => value.replace(/\/+$/, "")

export function pixServiceConfig() {
  const baseUrl = process.env.PIX_SERVICE_URL
  const secret = process.env.PIX_INTERNAL_SECRET
  if (!baseUrl || !secret) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "PIX_SERVICE_URL and PIX_INTERNAL_SECRET are required"
    )
  }
  return { baseUrl: trimSlash(baseUrl), secret }
}

async function pixFetch(path: string, init?: RequestInit) {
  const { baseUrl, secret } = pixServiceConfig()
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${secret}`,
      ...(init?.headers ?? {}),
    },
  })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new MedusaError(
      MedusaError.Types.UNEXPECTED_STATE,
      pixErrorMessage(typeof body?.error === "string" ? body.error : "")
    )
  }
  return body
}

export async function createPixCharge(input: CreatePixChargeInput) {
  return (await pixFetch("/internal/charges", {
    method: "POST",
    body: JSON.stringify(input),
  })) as PixCharge
}

export async function getPixCharge(id: string) {
  return (await pixFetch(`/internal/charges/${id}`)) as PixCharge
}

export async function cancelPixCharge(id: string) {
  return (await pixFetch(`/internal/charges/${id}/cancel`, {
    method: "POST",
  })) as PixCharge
}

export function pixErrorMessage(code: string) {
  if (code === "provider error") {
    return "Não foi possível gerar o Pix agora. Tente de novo em instantes."
  }
  if (code === "unauthorized") {
    return "O serviço Pix recusou a autenticação da loja."
  }
  if (code === "not found") {
    return "A cobrança Pix não foi encontrada."
  }
  if (code) {
    return "Não foi possível falar com o serviço Pix."
  }
  return "Não foi possível falar com o serviço Pix."
}

export function amountToCents(amount: unknown) {
  const value =
    typeof amount === "object" && amount !== null && "numeric" in amount
      ? Number((amount as { numeric: unknown }).numeric)
      : Number(amount)
  if (!Number.isFinite(value) || value <= 0) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, "Invalid cart total")
  }
  return Math.round(value * 100)
}

export function secretsMatch(header: string | undefined, secret: string) {
  if (!header || !secret) {
    return false
  }
  const token = header.startsWith("Bearer ") ? header.slice(7) : ""
  if (token.length !== secret.length) {
    return false
  }
  let diff = 0
  for (let i = 0; i < token.length; i++) {
    diff |= token.charCodeAt(i) ^ secret.charCodeAt(i)
  }
  return diff === 0
}
