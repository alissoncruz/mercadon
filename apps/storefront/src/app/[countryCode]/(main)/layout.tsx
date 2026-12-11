import { Metadata } from "next"

import { listCartOptions, retrieveCart } from "@lib/data/cart"
import { listCollections } from "@lib/data/collections"
import { retrieveCustomer } from "@lib/data/customer"
import { getBaseURL } from "@lib/util/env"
import { StoreCartShippingOption } from "@medusajs/types"
import CartMismatchBanner from "@modules/layout/components/cart-mismatch-banner"
import CategoryMenu from "@modules/layout/components/category-menu"
import Footer from "@modules/layout/templates/footer"
import Nav from "@modules/layout/templates/nav"
import FreeShippingPriceNudge from "@modules/shipping/components/free-shipping-price-nudge"

export const metadata: Metadata = {
  metadataBase: new URL(getBaseURL()),
}

export default async function PageLayout(props: { children: React.ReactNode }) {
  const customer = await retrieveCustomer()
  const cart = await retrieveCart()
  let shippingOptions: StoreCartShippingOption[] = []

  if (cart) {
    const { shipping_options } = await listCartOptions()

    shippingOptions = shipping_options
  }

  const { collections } = await listCollections({
    fields: "id, handle, title",
  })
  const categories = (collections ?? []).flatMap((collection) =>
    collection.id && collection.handle && collection.title
      ? [{ id: collection.id, handle: collection.handle, title: collection.title }]
      : []
  )

  const page = (
    <>
      {customer && cart && (
        <CartMismatchBanner customer={customer} cart={cart} />
      )}

      {cart && (
        <FreeShippingPriceNudge
          variant="popup"
          cart={cart}
          shippingOptions={shippingOptions}
        />
      )}
      {props.children}
    </>
  )

  return (
    <>
      <Nav />
      {categories.length ? (
        <div className="flex flex-col small:grid small:grid-cols-[minmax(0,1fr)_220px] small:items-start">
          <div className="order-2 min-w-0 small:order-1 small:col-start-1">
            {page}
          </div>
          <CategoryMenu collections={categories} />
        </div>
      ) : (
        page
      )}
      <Footer />
    </>
  )
}
