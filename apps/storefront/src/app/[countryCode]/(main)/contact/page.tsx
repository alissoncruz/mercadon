import { Metadata } from "next"

import { STORE_NAME } from "@lib/util/site"
import { PlaceholderNotice, PolicyPage } from "@modules/policies/templates"

export const dynamic = "force-static"
export const revalidate = 60

export const metadata: Metadata = {
  title: "Contato",
  description: `Como falar com a ${STORE_NAME}.`,
}

export default function ContactPage() {
  return (
    <PolicyPage title="Contato">
      <PlaceholderNotice />
      <p>
        Dúvida sobre pedido, entrega ou devolução? Fale com a {STORE_NAME} e
        informe o número do pedido.
      </p>
    </PolicyPage>
  )
}
