import { listProducts } from "@lib/data/products"
import { getProductPrice } from "@lib/util/get-product-price"
import { HttpTypes } from "@medusajs/types"
import { Heading, Text } from "@modules/common/components/ui"
import ProductPreview from "@modules/products/components/product-preview"

export default async function PromotionsByCategory({
  collections,
  region,
}: {
  collections: HttpTypes.StoreCollection[]
  region: HttpTypes.StoreRegion
}) {
  const sections = []

  for (const collection of collections) {
    const {
      response: { products },
    } = await listProducts({
      regionId: region.id,
      queryParams: {
        collection_id: collection.id,
        fields: "*variants.calculated_price",
        limit: 12,
      },
    })

    const promotions = (products ?? []).filter((product) => {
      const { cheapestPrice } = getProductPrice({ product })
      if (!cheapestPrice) {
        return false
      }
      return (
        cheapestPrice.calculated_price_number <
        cheapestPrice.original_price_number
      )
    })

    if (promotions.length) {
      sections.push({ collection, promotions })
    }
  }

  if (!sections.length) {
    return null
  }

  return (
    <section className="content-container py-12" data-testid="promotions">
      <Heading level="h2" className="txt-xlarge mb-8">
        Promoções
      </Heading>
      <ul className="flex flex-col gap-y-12">
        {sections.map(({ collection, promotions }) => (
          <li key={collection.id}>
            <Text className="txt-large mb-6">{collection.title}</Text>
            <ul className="grid grid-cols-2 small:grid-cols-3 gap-x-6 gap-y-12">
              {promotions.map((product) => (
                <li key={product.id}>
                  <ProductPreview product={product} region={region} isFeatured />
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  )
}
