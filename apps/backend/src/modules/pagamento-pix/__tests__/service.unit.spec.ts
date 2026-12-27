import { PaymentSessionStatus } from "@medusajs/framework/utils"
import { amountToCents, createPixCharge, pixErrorMessage, secretsMatch } from "../client"
import { pixChargeMatchesCart, pixConfirmationDecision } from "../decision"
import PixPaymentProvider from "../service"

describe("pagamento pix", () => {
  const originalFetch = global.fetch

  afterEach(() => {
    global.fetch = originalFetch
    delete process.env.PIX_SERVICE_URL
    delete process.env.PIX_INTERNAL_SECRET
  })

  it("converte o total do carrinho com o frete para centavos", () => {
    expect(amountToCents(42)).toBe(4200)
    expect(amountToCents(54.5)).toBe(5450)
  })

  it("inicia a sessão Pix sem criar cobrança", async () => {
    const provider = new PixPaymentProvider({}, {})
    const result = await provider.initiatePayment()

    expect(PixPaymentProvider.identifier).toBe("pix")
    expect(result.data).toEqual({ method: "pix" })
  })

  it("não autoriza enquanto a cobrança não está paga", async () => {
    process.env.PIX_SERVICE_URL = "http://pix.test"
    process.env.PIX_INTERNAL_SECRET = "secret"
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ id: "chg_1", status: "pending" }),
    }) as never

    const provider = new PixPaymentProvider({}, {})
    const result = await provider.authorizePayment({
      data: { charge_id: "chg_1" },
    })

    expect(result.status).toBe(PaymentSessionStatus.PENDING_AUTHORIZATION)
  })

  it("autoriza quando o serviço Pix confirma o pagamento", async () => {
    process.env.PIX_SERVICE_URL = "http://pix.test"
    process.env.PIX_INTERNAL_SECRET = "secret"
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ id: "chg_1", status: "paid" }),
    }) as never

    const provider = new PixPaymentProvider({}, {})
    const result = await provider.authorizePayment({
      data: { charge_id: "chg_1" },
    })

    expect(result.status).toBe(PaymentSessionStatus.AUTHORIZED)
  })

  it("recusa o aviso interno sem o segredo compartilhado", () => {
    expect(secretsMatch("Bearer other", "secret")).toBe(false)
    expect(secretsMatch("Bearer secret", "secret")).toBe(true)
  })

  it("cria a cobrança com o total do carrinho e o frete", async () => {
    process.env.PIX_SERVICE_URL = "http://pix.test"
    process.env.PIX_INTERNAL_SECRET = "secret"
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        id: "chg_1",
        status: "pending",
        amount_cents: 5400,
        qr_code: "000201",
      }),
    }) as never

    const charge = await createPixCharge({
      external_id: "cart_1",
      amount_cents: amountToCents(42 + 12),
      currency: "BRL",
      description: "Pedido Lua Delivery",
      payer_email: "cliente@example.com",
    })

    expect(charge.status).toBe("pending")
    expect(charge.amount_cents).toBe(5400)
    expect(global.fetch).toHaveBeenCalledWith(
      "http://pix.test/internal/charges",
      expect.objectContaining({ method: "POST" })
    )
  })

  it("não conclui o pedido quando o valor pago diverge do carrinho", () => {
    expect(
      pixConfirmationDecision({
        completed: false,
        status: "paid",
        amount_cents: 1000,
        currency: "BRL",
        cart_total: 54,
        cart_currency: "brl",
      })
    ).toBe("pending_review")
  })

  it("não conclui o pedido quando a cobrança expirou", () => {
    expect(
      pixConfirmationDecision({
        completed: false,
        status: "expired",
        amount_cents: 5400,
        currency: "BRL",
        cart_total: 54,
        cart_currency: "brl",
      })
    ).toBe("pending_review")
  })

  it("mantém um único pedido quando o aviso se repete", () => {
    expect(
      pixConfirmationDecision({
        completed: true,
        status: "paid",
        amount_cents: 5400,
        currency: "BRL",
        cart_total: 54,
        cart_currency: "brl",
      })
    ).toBe("already_completed")
  })

  it("explica em português quando o Mercado Pago recusa a cobrança", () => {
    expect(pixErrorMessage("provider error")).toBe(
      "Não foi possível gerar o Pix agora. Tente de novo em instantes."
    )
  })

  it("invalida a cobrança quando o total do carrinho muda", () => {
    expect(
      pixChargeMatchesCart({
        charge_amount_cents: 4200,
        charge_currency: "BRL",
        cart_total: 54,
        cart_currency: "brl",
      })
    ).toBe(false)
  })
})
