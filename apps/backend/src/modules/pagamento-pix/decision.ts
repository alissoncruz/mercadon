import { amountToCents } from "./client"

export type PixConfirmationDecision = "already_completed" | "complete" | "pending_review"

export function pixConfirmationDecision(input: {
  completed: boolean
  status: string
  amount_cents: number
  currency: string
  cart_total: unknown
  cart_currency: string
}): PixConfirmationDecision {
  if (input.completed) {
    return "already_completed"
  }

  const amountMatches =
    amountToCents(input.cart_total) === input.amount_cents &&
    input.cart_currency.toUpperCase() === input.currency.toUpperCase()

  if (input.status === "paid" && amountMatches) {
    return "complete"
  }

  return "pending_review"
}

export function pixChargeMatchesCart(input: {
  charge_amount_cents: number
  charge_currency: string
  cart_total: unknown
  cart_currency: string
}) {
  return (
    amountToCents(input.cart_total) === input.charge_amount_cents &&
    input.cart_currency.toUpperCase() === input.charge_currency.toUpperCase()
  )
}
