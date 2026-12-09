import { listProducts } from "@lib/data/products"
import { getProductPrice } from "@lib/util/get-product-price"
import { HttpTypes } from "@medusajs/types"
import PromoCarousel, { PromoSlide } from "./promo-carousel"

export default async function Hero({
  region,
}: {
  region: HttpTypes.StoreRegion
}) {
  const {
    response: { products },
  } = await listProducts({
    regionId: region.id,
    queryParams: {
      limit: 20,
      fields: "title,handle,thumbnail,*images,*variants.calculated_price",
    },
  })

  const slides: PromoSlide[] = []

  for (const product of products ?? []) {
    const image = product.thumbnail || product.images?.[0]?.url
    const { cheapestPrice } = getProductPrice({ product })
    if (!image || !cheapestPrice || !product.id || !product.handle || !product.title) {
      continue
    }
    if (
      cheapestPrice.calculated_price_number >=
      cheapestPrice.original_price_number
    ) {
      continue
    }
    slides.push({
      id: product.id,
      title: product.title,
      handle: product.handle,
      image,
      salePrice: cheapestPrice.calculated_price,
      originalPrice: cheapestPrice.original_price,
    })
  }

  if (!slides.length) {
    return null
  }

  return <PromoCarousel slides={slides} />
}
