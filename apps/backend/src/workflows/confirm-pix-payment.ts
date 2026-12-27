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
import { completeCartWorkflow } from "@medusajs/medusa/core-flows"
import { amountToCents } from "../modules/pagamento-pix/client"
import { pixConfirmationDecision } from "../modules/pagamento-pix/decision"

export type ConfirmPixPaymentInput = {
  charge_id: string
  external_id: string
  status: string
  amount_cents: number
  currency: string
  provider_payment_id?: string
}

type ConfirmPixPaymentResult = {
  order_id: string | null
  pending_review: boolean
  already_completed: boolean
}

const confirmPixPaymentStep = createStep(
  "confirm-pix-payment",
  async (input: ConfirmPixPaymentInput, { container }) => {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const cartModule = container.resolve(Modules.CART)
    const logger = container.resolve(ContainerRegistrationKeys.LOGGER)

    const { data: carts } = await query.graph({
      entity: "cart",
      fields: [
        "id",
        "email",
        "total",
        "currency_code",
        "completed_at",
        "metadata",
        "order.id",
      ],
      filters: { id: input.external_id },
    })

    const cart = carts[0] as
      | {
          id: string
          total?: unknown
          currency_code?: string
          completed_at?: string | null
          metadata?: Record<string, unknown> | null
          order?: { id?: string } | null
        }
      | undefined

    if (!cart) {
      throw new MedusaError(MedusaError.Types.NOT_FOUND, "Cart not found")
    }

    const decision = pixConfirmationDecision({
      completed: Boolean(cart.completed_at || cart.order?.id),
      status: input.status,
      amount_cents: input.amount_cents,
      currency: input.currency,
      cart_total: cart.total,
      cart_currency: cart.currency_code ?? "",
    })

    if (decision === "already_completed") {
      return new StepResponse<ConfirmPixPaymentResult>({
        order_id: cart.order?.id ?? null,
        pending_review: false,
        already_completed: true,
      })
    }

    const expectedCents = amountToCents(cart.total)

    if (decision === "pending_review") {
      await cartModule.updateCarts(cart.id, {
        metadata: {
          ...(cart.metadata ?? {}),
          pix_pendency: {
            charge_id: input.charge_id,
            status: input.status,
            amount_cents: input.amount_cents,
            expected_cents: expectedCents,
            provider_payment_id: input.provider_payment_id ?? null,
            recorded_at: new Date().toISOString(),
          },
        },
      })
      logger.warn(`Pix pendente de análise para o carrinho ${cart.id}`)
      return new StepResponse<ConfirmPixPaymentResult>({
        order_id: null,
        pending_review: true,
        already_completed: false,
      })
    }

    try {
      const { result } = await completeCartWorkflow(container).run({
        input: { id: cart.id },
      })
      return new StepResponse<ConfirmPixPaymentResult>({
        order_id: result.id,
        pending_review: false,
        already_completed: false,
      })
    } catch (error) {
      await cartModule.updateCarts(cart.id, {
        metadata: {
          ...(cart.metadata ?? {}),
          pix_pendency: {
            charge_id: input.charge_id,
            status: "paid_unfulfilled",
            amount_cents: input.amount_cents,
            provider_payment_id: input.provider_payment_id ?? null,
            recorded_at: new Date().toISOString(),
          },
        },
      })
      logger.warn(`Pix pago sem pedido para o carrinho ${cart.id}`)
      throw error
    }
  }
)

const confirmPixPaymentWorkflow = createWorkflow(
  "confirm-pix-payment",
  (input: ConfirmPixPaymentInput) => {
    const result = confirmPixPaymentStep(input)
    return new WorkflowResponse(result)
  }
)

export default confirmPixPaymentWorkflow
