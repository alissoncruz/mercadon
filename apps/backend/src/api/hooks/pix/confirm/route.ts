import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { secretsMatch } from "../../../../modules/pagamento-pix/client"
import confirmPixPaymentWorkflow from "../../../../workflows/confirm-pix-payment"

type ConfirmBody = {
  charge_id?: string
  external_id?: string
  status?: string
  amount_cents?: number
  currency?: string
  provider_payment_id?: string
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const secret = process.env.PIX_INTERNAL_SECRET ?? ""
  if (!secretsMatch(req.headers.authorization, secret)) {
    res.status(401).json({ error: "unauthorized" })
    return
  }

  const body = (req.body ?? {}) as ConfirmBody
  if (
    !body.charge_id ||
    !body.external_id ||
    !body.status ||
    typeof body.amount_cents !== "number" ||
    !body.currency
  ) {
    res.status(400).json({ error: "invalid payload" })
    return
  }

  const { result } = await confirmPixPaymentWorkflow(req.scope).run({
    input: {
      charge_id: body.charge_id,
      external_id: body.external_id,
      status: body.status,
      amount_cents: body.amount_cents,
      currency: body.currency,
      provider_payment_id: body.provider_payment_id,
    },
  })

  res.status(200).json(result)
}
