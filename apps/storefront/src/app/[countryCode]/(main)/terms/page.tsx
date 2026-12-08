import { Metadata } from "next"

import { STORE_NAME } from "@lib/util/site"
import { PlaceholderNotice, PolicyPage } from "@modules/policies/templates"

export const dynamic = "force-static"
export const revalidate = 60

export const metadata: Metadata = {
  title: "Termos de uso",
  description: `Termos das compras na ${STORE_NAME}.`,
}

export default function TermsPage() {
  return (
    <PolicyPage title="Termos de uso">
      <PlaceholderNotice />
      <p>
        Ao fazer um pedido na {STORE_NAME}, você aceita estes termos. Preços,
        disponibilidade e entrega aparecem na página do produto e no pagamento,
        e podem mudar.
      </p>
      <p>
        O pedido é confirmado por e-mail depois do pagamento. Devoluções seguem
        a política de devolução.
      </p>
    </PolicyPage>
  )
}
