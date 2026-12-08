import { Metadata } from "next"

import { STORE_NAME } from "@lib/util/site"
import { PlaceholderNotice, PolicyPage } from "@modules/policies/templates"

export const dynamic = "force-static"
export const revalidate = 60

export const metadata: Metadata = {
  title: "Política de privacidade",
  description: `Como a ${STORE_NAME} coleta e usa dados pessoais.`,
}

export default function PrivacyPage() {
  return (
    <PolicyPage title="Política de privacidade">
      <PlaceholderNotice />
      <p>
        A {STORE_NAME} usa os dados que você informa no pagamento, como nome,
        e-mail e endereço, para processar e entregar o pedido.
      </p>
      <p>
        Os dados de pagamento ficam com o provedor de pagamento e não são
        guardados pela loja. Cookies mantêm o carrinho e a sessão.
      </p>
    </PolicyPage>
  )
}
