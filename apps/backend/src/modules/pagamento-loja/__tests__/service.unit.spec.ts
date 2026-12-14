import { PaymentActions, PaymentSessionStatus } from "@medusajs/framework/utils"
import {
  DinheiroPaymentProvider,
  RetiradaPaymentProvider,
} from "../service"

describe("pagamento da loja", () => {
  it("autoriza dinheiro sem dados de cartão", async () => {
    const provider = new DinheiroPaymentProvider({}, {})
    const result = await provider.authorizePayment({} as never)

    expect(DinheiroPaymentProvider.identifier).toBe("dinheiro")
    expect(result.status).toBe(PaymentSessionStatus.AUTHORIZED)
    expect(result.data).toEqual({ method: "dinheiro" })
  })

  it("captura devolve a mesma forma, sem cobrança nova", async () => {
    const provider = new DinheiroPaymentProvider({}, {})
    const result = await provider.capturePayment({
      data: { method: "dinheiro" },
    } as never)

    expect(result.data).toEqual({ method: "dinheiro" })
  })

  it("atualização sem dados ainda guarda a forma", async () => {
    const provider = new RetiradaPaymentProvider({}, {})
    const result = await provider.updatePayment({} as never)

    expect(result.data).toEqual({ method: "retirada" })
  })

  it("webhook não confirma o pagamento", async () => {
    const provider = new RetiradaPaymentProvider({}, {})
    const result = await provider.getWebhookActionAndData({} as never)

    expect(result.action).toBe(PaymentActions.NOT_SUPPORTED)
  })
})
