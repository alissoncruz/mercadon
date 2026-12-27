"use client"

import { isAdyen, isManual, isPix, isStorePayment, isStripeLike } from "@lib/constants"
import { placeOrder } from "@lib/data/cart"
import { HttpTypes } from "@medusajs/types"
import { Button, Text } from "@modules/common/components/ui"
import { useElements, useStripe } from "@stripe/react-stripe-js"
import { useParams, useRouter } from "next/navigation"
import React, { useEffect, useState } from "react"
import ErrorMessage from "../error-message"
import { getPaymentErrorMessage } from "@lib/util/payment-error"
import AdyenPaymentButton from "./adyen-payment-button"

type PaymentButtonProps = {
  cart: HttpTypes.StoreCart
  "data-testid": string
}

const PaymentButton: React.FC<PaymentButtonProps> = ({
  cart,
  "data-testid": dataTestId,
}) => {
  const notReady =
    !cart ||
    !cart.shipping_address ||
    !cart.billing_address ||
    !cart.email ||
    (cart.shipping_methods?.length ?? 0) < 1

  const paymentSession = cart.payment_collection?.payment_sessions?.[0]

  switch (true) {
    case isStripeLike(paymentSession?.provider_id):
      return (
        <StripePaymentButton
          notReady={notReady}
          cart={cart}
          data-testid={dataTestId}
        />
      )
    case isAdyen(paymentSession?.provider_id):
      return (
        <AdyenPaymentButton
          notReady={notReady}
          cart={cart}
          data-testid={dataTestId}
        />
      )
    case isPix(paymentSession?.provider_id):
      return (
        <PixPaymentButton
          notReady={notReady}
          cart={cart}
          data-testid={dataTestId}
        />
      )
    case isManual(paymentSession?.provider_id) ||
      isStorePayment(paymentSession?.provider_id):
      return (
        <ManualTestPaymentButton notReady={notReady} data-testid={dataTestId} />
      )
    default:
      return <Button disabled>Selecione uma forma de pagamento</Button>
  }
}

const StripePaymentButton = ({
  cart,
  notReady,
  "data-testid": dataTestId,
}: {
  cart: HttpTypes.StoreCart
  notReady: boolean
  "data-testid"?: string
}) => {
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const onPaymentCompleted = async () => {
    await placeOrder()
      .catch((err) => {
        setErrorMessage(err.message)
      })
      .finally(() => {
        setSubmitting(false)
      })
  }

  const stripe = useStripe()
  const elements = useElements()
  const { countryCode } = useParams()

  const disabled = !stripe || !elements ? true : false

  const handlePayment = async () => {
    if (!stripe || !elements || !cart) {
      return
    }

    setSubmitting(true)

    await stripe
      .confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/api/payment-return?cart_id=${cart.id}&country_code=${countryCode}`,
          payment_method_data: {
            billing_details: {
              name:
                cart.billing_address?.first_name +
                " " +
                cart.billing_address?.last_name,
              address: {
                city: cart.billing_address?.city ?? undefined,
                country: cart.billing_address?.country_code ?? undefined,
                line1: cart.billing_address?.address_1 ?? undefined,
                line2: cart.billing_address?.address_2 ?? undefined,
                postal_code: cart.billing_address?.postal_code ?? undefined,
                state: cart.billing_address?.province ?? undefined,
              },
              email: cart.email,
              phone: cart.billing_address?.phone ?? undefined,
            },
          },
        },
        // Only leave the site when the selected method actually requires it, so
        // card payments still complete inline.
        redirect: "if_required",
      })
      .then(({ error, paymentIntent }) => {
        if (error) {
          const pi = error.payment_intent

          if (
            (pi && pi.status === "requires_capture") ||
            (pi && pi.status === "succeeded")
          ) {
            onPaymentCompleted()
            return
          }

          setErrorMessage(getPaymentErrorMessage(error))
          setSubmitting(false)
          return
        }

        if (
          paymentIntent.status === "requires_capture" ||
          paymentIntent.status === "succeeded"
        ) {
          onPaymentCompleted()
          return
        }

        setSubmitting(false)
      })
      .catch((error) => {
        setErrorMessage(getPaymentErrorMessage(error))
        setSubmitting(false)
      })
  }

  return (
    <>
      <Button
        disabled={disabled || notReady}
        onClick={handlePayment}
        size="large"
        isLoading={submitting}
        data-testid={dataTestId}
      >
        Fazer pedido
      </Button>
      <ErrorMessage
        error={errorMessage}
        data-testid="stripe-payment-error-message"
      />
    </>
  )
}

const PixPaymentButton = ({
  cart,
  notReady,
  "data-testid": dataTestId,
}: {
  cart: HttpTypes.StoreCart
  notReady: boolean
  "data-testid"?: string
}) => {
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [charge, setCharge] = useState<{
    status: string
    qr_code?: string
    qr_code_base64?: string
    amount_cents?: number
    expires_at?: string
    order_id?: string | null
  } | null>(null)
  const { countryCode } = useParams()
  const router = useRouter()

  const handlePayment = async () => {
    setSubmitting(true)
    setErrorMessage(null)
    try {
      const { createCartPixCharge } = await import("@lib/data/payment")
      const created = await createCartPixCharge(cart.id)
      setCharge(created)
      if (created.order_id) {
        router.push(`/${countryCode}/order/${created.order_id}/confirmed`)
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : String(err))
    } finally {
      setSubmitting(false)
    }
  }

  useEffect(() => {
    if (!charge || charge.order_id || charge.status === "expired") {
      return
    }

    const timer = window.setInterval(async () => {
      try {
        const { retrieveCartPixCharge } = await import("@lib/data/payment")
        const current = await retrieveCartPixCharge(cart.id)
        setCharge(current)
        if (current.order_id) {
          router.push(`/${countryCode}/order/${current.order_id}/confirmed`)
        }
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : String(err))
      }
    }, 3000)

    return () => window.clearInterval(timer)
  }, [cart.id, charge, countryCode, router])

  if (charge?.qr_code) {
    const amount =
      typeof charge.amount_cents === "number"
        ? (charge.amount_cents / 100).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL",
          })
        : null
    const expires = charge.expires_at
      ? new Date(charge.expires_at).toLocaleString("pt-BR")
      : null

    return (
      <div className="flex flex-col gap-y-4">
        <Text className="txt-medium text-ui-fg-base">
          Pague com Pix. O pedido só é criado depois da confirmação.
        </Text>
        {charge.qr_code_base64 && (
          // The Pix QR is a PNG generated by the payment service.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={`data:image/png;base64,${charge.qr_code_base64}`}
            alt="QR Code Pix"
            className="h-48 w-48"
          />
        )}
        <Text className="txt-medium text-ui-fg-subtle break-all">
          {charge.qr_code}
        </Text>
        <Button
          size="large"
          variant="secondary"
          onClick={() => navigator.clipboard.writeText(charge.qr_code ?? "")}
        >
          Copiar código Pix
        </Button>
        {amount && (
          <Text className="txt-medium-plus text-ui-fg-base">Valor: {amount}</Text>
        )}
        {expires && (
          <Text className="txt-medium text-ui-fg-subtle">Pague até {expires}</Text>
        )}
        {charge.status === "expired" && (
          <Button
            size="large"
            onClick={handlePayment}
            isLoading={submitting}
            disabled={notReady}
          >
            Gerar outro Pix
          </Button>
        )}
        <ErrorMessage
          error={errorMessage}
          data-testid="pix-payment-error-message"
        />
      </div>
    )
  }

  return (
    <>
      <Button
        disabled={notReady}
        isLoading={submitting}
        onClick={handlePayment}
        size="large"
        data-testid={dataTestId}
      >
        Fazer pedido
      </Button>
      <ErrorMessage
        error={errorMessage}
        data-testid="pix-payment-error-message"
      />
    </>
  )
}

const ManualTestPaymentButton = ({ notReady }: { notReady: boolean }) => {
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const onPaymentCompleted = async () => {
    await placeOrder()
      .catch((err) => {
        setErrorMessage(err.message)
      })
      .finally(() => {
        setSubmitting(false)
      })
  }

  const handlePayment = () => {
    setSubmitting(true)

    onPaymentCompleted()
  }

  return (
    <>
      <Button
        disabled={notReady}
        isLoading={submitting}
        onClick={handlePayment}
        size="large"
        data-testid="submit-order-button"
      >
        Fazer pedido
      </Button>
      <ErrorMessage
        error={errorMessage}
        data-testid="manual-payment-error-message"
      />
    </>
  )
}

export default PaymentButton
