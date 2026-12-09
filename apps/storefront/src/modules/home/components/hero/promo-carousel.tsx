"use client"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useEffect, useState } from "react"

export type PromoSlide = {
  id: string
  title: string
  handle: string
  image: string
  salePrice: string
  originalPrice: string
}

function Pal() {
  return (
    <svg
      className="mx-auto h-auto w-[140px] small:w-[168px]"
      viewBox="0 0 180 250"
      role="img"
      aria-label="Personagem amarelo de macacão e óculos"
    >
      <path d="M74 46c2-18 10-18 12-2" fill="none" stroke="#1a1a1a" strokeWidth="3" strokeLinecap="round" />
      <path d="M88 40c3-20 12-18 12 2" fill="none" stroke="#1a1a1a" strokeWidth="3" strokeLinecap="round" />
      <path d="M104 46c4-16 14-12 10 4" fill="none" stroke="#1a1a1a" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="90" cy="118" rx="58" ry="76" fill="#ffe14d" stroke="#1a1a1a" strokeWidth="3" />
      <path d="M148 132c22-8 30-40 16-58" fill="none" stroke="#ffe14d" strokeWidth="18" strokeLinecap="round" />
      <circle cx="162" cy="70" r="11" fill="#1a1a1a" />
      <path d="M34 148c-18 6-22 30-8 40" fill="none" stroke="#ffe14d" strokeWidth="18" strokeLinecap="round" />
      <circle cx="22" cy="192" r="11" fill="#1a1a1a" />
      <path d="M38 156h104v36c0 30-24 50-52 50s-52-20-52-50z" fill="#1e3a5f" stroke="#1a1a1a" strokeWidth="3" />
      <path d="M64 156l12-34h10l-8 34z" fill="#1e3a5f" stroke="#1a1a1a" strokeWidth="3" />
      <path d="M116 156l-12-34h-10l8 34z" fill="#1e3a5f" stroke="#1a1a1a" strokeWidth="3" />
      <rect x="68" y="176" width="44" height="30" rx="8" fill="#16304f" stroke="#1a1a1a" strokeWidth="2" />
      <circle cx="90" cy="188" r="4" fill="#ffe14d" />
      <rect x="34" y="86" width="112" height="18" rx="6" fill="#1a1a1a" />
      <circle cx="66" cy="95" r="24" fill="#e7eef6" stroke="#9aa6b4" strokeWidth="7" />
      <circle cx="114" cy="95" r="24" fill="#e7eef6" stroke="#9aa6b4" strokeWidth="7" />
      <circle cx="66" cy="96" r="9" fill="#1a1a1a" />
      <circle cx="114" cy="96" r="9" fill="#1a1a1a" />
      <circle cx="69" cy="92" r="3" fill="#ffffff" />
      <circle cx="117" cy="92" r="3" fill="#ffffff" />
      <path d="M68 128c8 16 36 16 44 0" fill="none" stroke="#1a1a1a" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="66" cy="232" rx="18" ry="9" fill="#1a1a1a" />
      <ellipse cx="114" cy="232" rx="18" ry="9" fill="#1a1a1a" />
    </svg>
  )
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
    <section className="bg-[#ffe14d]" data-testid="promo-carousel">
      <div className="content-container grid items-end gap-4 py-8 small:grid-cols-[minmax(0,1fr)_168px]">
        <div className="grid content-end gap-3">
          <p className="w-fit rounded-full bg-[#1e3a5f] px-3 py-1 text-[#f6f1df]">
            Promoções do dia
          </p>
          <LocalizedClientLink href={`/products/${slide.handle}`}>
            <p className="text-2xl text-[#1a1a1a]">{slide.title}</p>
            <p className="mt-1 flex items-baseline gap-3">
              <span className="text-2xl text-[#1a1a1a]">{slide.salePrice}</span>
              <span className="text-base text-[#5c5346] line-through">
                {slide.originalPrice}
              </span>
            </p>
          </LocalizedClientLink>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="min-h-10 rounded-full bg-[#1a1a1a] px-4 py-2 text-[#ffe14d]"
              onClick={() =>
                setIndex((current) => (current + slides.length - 1) % slides.length)
              }
            >
              Anterior
            </button>
            <button
              type="button"
              className="min-h-10 rounded-full bg-[#1a1a1a] px-4 py-2 text-[#ffe14d]"
              onClick={() => setIndex((current) => (current + 1) % slides.length)}
            >
              Próxima
            </button>
          </div>
        </div>
        <Pal />
      </div>
    </section>
  )
}
