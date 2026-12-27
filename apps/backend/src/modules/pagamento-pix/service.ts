import {
  AbstractPaymentProvider,
  PaymentActions,
  PaymentSessionStatus,
} from "@medusajs/framework/utils"
import { cancelPixCharge, getPixCharge } from "./client"

export const pixPaymentProviderId = "pp_pix_pix"

class PixPaymentProvider extends AbstractPaymentProvider {
  static identifier = "pix"

  constructor(
    container: Record<string, unknown>,
    options: Record<string, unknown>
  ) {
    super(container as never, options as never)
  }

  async initiatePayment() {
    return {
      id: "pix",
      data: { method: "pix" },
    }
  }

  async authorizePayment(input: { data?: Record<string, unknown> }) {
    const chargeId = input.data?.charge_id
    if (typeof chargeId !== "string" || !chargeId) {
      return {
        data: input.data ?? { method: "pix" },
        status: PaymentSessionStatus.PENDING_AUTHORIZATION,
      }
    }

    const charge = await getPixCharge(chargeId)
    if (charge.status === "paid") {
      return {
        data: { ...(input.data ?? {}), method: "pix", charge_id: charge.id },
        status: PaymentSessionStatus.AUTHORIZED,
      }
    }

    return {
      data: { ...(input.data ?? {}), method: "pix", charge_id: charge.id },
      status: PaymentSessionStatus.PENDING_AUTHORIZATION,
    }
  }

  async getPaymentStatus(input: { data?: Record<string, unknown> }) {
    const chargeId = input.data?.charge_id
    if (typeof chargeId !== "string" || !chargeId) {
      return { status: PaymentSessionStatus.PENDING }
    }
    const charge = await getPixCharge(chargeId)
    if (charge.status === "paid") {
      return { status: PaymentSessionStatus.AUTHORIZED }
    }
    return { status: PaymentSessionStatus.PENDING }
  }

  async updatePayment(input: { data?: Record<string, unknown> }) {
    return { data: input.data ?? { method: "pix" } }
  }

  async deletePayment(input: { data?: Record<string, unknown> }) {
    const chargeId = input.data?.charge_id
    if (typeof chargeId === "string" && chargeId) {
      await cancelPixCharge(chargeId).catch(() => undefined)
    }
    return { data: {} }
  }

  async capturePayment(input: { data?: Record<string, unknown> }) {
    return { data: input.data ?? { method: "pix" } }
  }

  async refundPayment(input: { data?: Record<string, unknown> }) {
    return { data: input.data ?? { method: "pix" } }
  }

  async cancelPayment(input: { data?: Record<string, unknown> }) {
    const chargeId = input.data?.charge_id
    if (typeof chargeId === "string" && chargeId) {
      await cancelPixCharge(chargeId).catch(() => undefined)
    }
    return { data: {} }
  }

  async retrievePayment(input: { data?: Record<string, unknown> }) {
    return input.data ?? { method: "pix" }
  }

  async getWebhookActionAndData() {
    return { action: PaymentActions.NOT_SUPPORTED }
  }
}

export default PixPaymentProvider
