"use client"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Image from "next/image"
import { useEffect, useState } from "react"

export type PromoSlide = {
  id: string
  title: string
  handle: string
  image: string
  salePrice: string
  originalPrice: string
}

export default function PromoCarousel({ slides }: { slides: PromoSlide[] }) {
  const [index, setIndex] = useState(0)
  const slide = slides[index]

  useEffect(() => {
    if (slides.length < 2) {
      return
    }
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    if (media.matches) {
      return
    }
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % slides.length)
    }, 5000)
    return () => window.clearInterval(timer)
  }, [slides.length])

  if (!slide) {
    return null
  }

  return (
    <section
      className="relative min-h-[70vh] overflow-hidden border-b border-ui-border-base bg-white"
      data-testid="promo-carousel"
    >
      <LocalizedClientLink
        href={`/products/${slide.handle}`}
        className="absolute inset-0 block"
      >
        <Image
          src={slide.image}
          alt={slide.title}
          fill
          className="object-cover"
          sizes="100vw"
          priority
        />
      </LocalizedClientLink>
      <div className="absolute inset-x-0 top-0 bg-[#b42318] px-6 py-3 text-white">
        <p className="text-base font-medium">Promoções do dia</p>
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-white px-6 py-5">
        <LocalizedClientLink href={`/products/${slide.handle}`}>
          <p className="text-2xl text-ui-fg-base">{slide.title}</p>
          <p className="mt-1 flex items-baseline gap-3">
            <span className="text-3xl text-[#b42318]">{slide.salePrice}</span>
            <span className="text-base text-ui-fg-muted line-through">
              {slide.originalPrice}
            </span>
          </p>
        </LocalizedClientLink>
        <div className="flex gap-2">
          <button
            type="button"
            className="bg-[#b42318] px-4 py-2 text-white"
            onClick={() =>
              setIndex((current) => (current + slides.length - 1) % slides.length)
            }
          >
            Anterior
          </button>
          <button
            type="button"
            className="bg-[#b42318] px-4 py-2 text-white"
            onClick={() => setIndex((current) => (current + 1) % slides.length)}
          >
            Próxima
          </button>
        </div>
      </div>
    </section>
  )
}
