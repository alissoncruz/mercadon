import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { cancelPixCharge, getPixCharge } from "../../../../../modules/pagamento-pix/client"
import { pixChargeMatchesCart } from "../../../../../modules/pagamento-pix/decision"
import confirmPixPaymentWorkflow from "../../../../../workflows/confirm-pix-payment"
import createPixChargeWorkflow from "../../../../../workflows/create-pix-charge"

type CartRecord = {
  id: string
  total?: unknown
  currency_code?: string
  completed_at?: string | null
  payment_collection?: {
    payment_sessions?: {
      id: string
      provider_id: string
      data?: Record<string, unknown> | null
    }[]
  } | null
  order?: { id?: string } | null
}

async function loadCart(req: MedusaRequest, id: string) {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "cart",
    fields: [
      "id",
      "total",
      "currency_code",
      "completed_at",
      "order.id",
      "payment_collection.payment_sessions.id",
      "payment_collection.payment_sessions.provider_id",
      "payment_collection.payment_sessions.data",
    ],
    filters: { id },
  })
  return data[0] as CartRecord | undefined
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const { result } = await createPixChargeWorkflow(req.scope).run({
    input: { cart_id: req.params.id },
  })
  res.status(200).json(result)
}

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const cart = await loadCart(req, req.params.id)
  if (!cart) {
    res.status(404).json({ error: "cart not found" })
    return
  }

  if (cart.completed_at || cart.order?.id) {
    res.status(200).json({
      status: "paid",
      order_id: cart.order?.id ?? null,
    })
    return
  }

  const session = cart.payment_collection?.payment_sessions?.find(
    (item) => item.provider_id === "pp_pix_pix"
  )
  const chargeId = session?.data?.charge_id
  if (typeof chargeId !== "string" || !chargeId) {
    res.status(404).json({ error: "pix charge not found" })
    return
  }

  const charge = await getPixCharge(chargeId)
  if (
    charge.status === "pending" &&
    !pixChargeMatchesCart({
      charge_amount_cents: charge.amount_cents,
      charge_currency: charge.currency,
      cart_total: cart.total,
      cart_currency: cart.currency_code ?? "",
    })
  ) {
    await cancelPixCharge(charge.id)
    res.status(200).json({
      status: "expired",
      order_id: null,
      qr_code: charge.qr_code,
      qr_code_base64: charge.qr_code_base64,
      amount_cents: charge.amount_cents,
      expires_at: charge.expires_at,
    })
    return
  }

  if (charge.status === "paid") {
    const { result } = await confirmPixPaymentWorkflow(req.scope).run({
      input: {
        charge_id: charge.id,
        external_id: cart.id,
        status: charge.status,
        amount_cents: charge.amount_cents,
        currency: charge.currency,
        provider_payment_id: charge.provider_payment_id,
      },
    })
    res.status(200).json({
      status: charge.status,
      order_id: result.order_id,
      qr_code: charge.qr_code,
      qr_code_base64: charge.qr_code_base64,
      amount_cents: charge.amount_cents,
      expires_at: charge.expires_at,
    })
    return
  }

  res.status(200).json({
    status: charge.status,
    order_id: null,
    qr_code: charge.qr_code,
    qr_code_base64: charge.qr_code_base64,
    amount_cents: charge.amount_cents,
    expires_at: charge.expires_at,
  })
}
