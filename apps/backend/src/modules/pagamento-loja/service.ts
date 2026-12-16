import {
  AbstractPaymentProvider,
  PaymentActions,
  PaymentSessionStatus,
} from "@medusajs/framework/utils"

const providerKey = "loja"

export const storePaymentProviderIds = [
  "retirada",
  "credito",
  "debito",
  "dinheiro",
].map((method) => `pp_${method}_${providerKey}`)

function createStorePaymentProvider(method: string) {
  class StorePaymentProvider extends AbstractPaymentProvider {
    static identifier = method

    // Public so ModuleProvider accepts the class and tests can construct it.
    constructor(container: Record<string, unknown>, options: Record<string, unknown>) {
      // AbstractPaymentProvider constructor is protected; subclass must re-expose it.
      super(container as never, options as never)
    }

    async initiatePayment() {
      return { id: method, data: { method } }
    }

    async authorizePayment() {
      return {
        data: { method },
        status: PaymentSessionStatus.AUTHORIZED,
      }
    }

    async getPaymentStatus() {
      return { status: PaymentSessionStatus.AUTHORIZED }
    }

    async updatePayment(input: { data?: Record<string, unknown> }) {
      return { data: input.data ?? { method } }
    }

    async deletePayment() {
      return { data: {} }
    }

    async capturePayment(input: { data?: Record<string, unknown> }) {
      return { data: input.data ?? { method } }
    }

    async refundPayment(input: { data?: Record<string, unknown> }) {
      return { data: input.data ?? { method } }
    }

    async cancelPayment() {
      return { data: {} }
    }

    async retrievePayment(input: { data?: Record<string, unknown> }) {
      return input.data ?? { method }
    }

    async getWebhookActionAndData() {
      return { action: PaymentActions.NOT_SUPPORTED }
    }
  }

  return StorePaymentProvider
}

export const RetiradaPaymentProvider = createStorePaymentProvider("retirada")
export const CreditoPaymentProvider = createStorePaymentProvider("credito")
export const DebitoPaymentProvider = createStorePaymentProvider("debito")
export const DinheiroPaymentProvider = createStorePaymentProvider("dinheiro")
