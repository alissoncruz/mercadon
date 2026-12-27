import {
  createStep,
  createWorkflow,
  StepResponse,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import {
  ContainerRegistrationKeys,
  MedusaError,
  Modules,
} from "@medusajs/framework/utils"
import { amountToCents, createPixCharge } from "../modules/pagamento-pix/client"

type CreatePixChargeWorkflowInput = {
  cart_id: string
}

type CreatePixChargeResult = {
  charge_id: string | null
  status: string
  qr_code: string
  qr_code_base64: string
  amount_cents: number
  expires_at: string | null
  order_id: string | null
}

const createPixChargeStep = createStep(
  "create-pix-charge",
  async (input: CreatePixChargeWorkflowInput, { container }) => {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const { data } = await query.graph({
      entity: "cart",
      fields: [
        "id",
        "email",
        "total",
        "currency_code",
        "completed_at",
        "order.id",
        "payment_collection.payment_sessions.id",
        "payment_collection.payment_sessions.provider_id",
        "payment_collection.payment_sessions.data",
      ],
      filters: { id: input.cart_id },
    })

    const cart = data[0] as
      | {
          id: string
          email?: string | null
          total?: unknown
          currency_code?: string
          completed_at?: string | null
          order?: { id?: string } | null
          payment_collection?: {
            payment_sessions?: {
              id: string
              provider_id: string
              data?: Record<string, unknown> | null
            }[]
          } | null
        }
      | undefined

    if (!cart) {
      throw new MedusaError(MedusaError.Types.NOT_FOUND, "Cart not found")
    }
    if (cart.completed_at || cart.order?.id) {
      return new StepResponse<CreatePixChargeResult>({
        charge_id: null,
        status: "paid",
        qr_code: "",
        qr_code_base64: "",
        amount_cents: amountToCents(cart.total),
        expires_at: null,
        order_id: cart.order?.id ?? null,
      })
    }
    if (!cart.email) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Cart email is required"
      )
    }

    const session = cart.payment_collection?.payment_sessions?.find(
      (item) => item.provider_id === "pp_pix_pix"
    )
    if (!session) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Pix payment session is required"
      )
    }

    const charge = await createPixCharge({
      external_id: cart.id,
      amount_cents: amountToCents(cart.total),
      currency: (cart.currency_code ?? "brl").toUpperCase(),
      description: "Pedido Lua Delivery",
      payer_email: cart.email,
    })

    const paymentModule = container.resolve(Modules.PAYMENT)
    await paymentModule.updatePaymentSession({
      id: session.id,
      currency_code: cart.currency_code ?? "brl",
      amount: amountToCents(cart.total) / 100,
      data: {
        ...(session.data ?? {}),
        method: "pix",
        charge_id: charge.id,
        qr_code: charge.qr_code,
        qr_code_base64: charge.qr_code_base64,
        expires_at: charge.expires_at,
        amount_cents: charge.amount_cents,
      },
    })

    return new StepResponse<CreatePixChargeResult>({
      charge_id: charge.id,
      status: charge.status,
      qr_code: charge.qr_code,
      qr_code_base64: charge.qr_code_base64,
      amount_cents: charge.amount_cents,
      expires_at: charge.expires_at,
      order_id: cart.order?.id ?? null,
    })
  }
)

const createPixChargeWorkflow = createWorkflow(
  "create-pix-charge",
  (input: CreatePixChargeWorkflowInput) => {
    const result = createPixChargeStep(input)
    return new WorkflowResponse(result)
  }
)

export default createPixChargeWorkflow
