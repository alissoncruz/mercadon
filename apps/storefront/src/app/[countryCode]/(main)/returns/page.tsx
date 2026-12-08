import { Metadata } from "next"

import { getStorePolicies } from "@lib/data/store-policies"
import { PoliciesUnavailable, PolicyPage } from "@modules/policies/templates"

export const dynamic = "force-static"
export const revalidate = 60

export const metadata: Metadata = {
  title: "Política de devolução",
  description: "Como devolver um item e receber o reembolso.",
}

export default async function ReturnsPage(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  const { current } = await getStorePolicies(countryCode)

  return (
    <PolicyPage title="Política de devolução">
      {current ? (
        <>
          <p>
            Você pode devolver itens em até {current.returnWindowDays} dias
            depois da entrega. A devolução é pelo correio.
          </p>
          <p>
            {current.freeReturns
              ? "O frete da devolução é grátis."
              : "O frete da devolução é pago por quem compra."}
          </p>
        </>
      ) : (
        <PoliciesUnavailable />
      )}
    </PolicyPage>
  )
}
