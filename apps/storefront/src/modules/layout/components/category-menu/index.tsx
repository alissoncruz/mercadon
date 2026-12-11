"use client"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { clx } from "@modules/common/components/ui"
import { useParams, usePathname } from "next/navigation"
import { useState } from "react"

type CategoryLink = {
  id: string
  title: string
  handle: string
}

export default function CategoryMenu({
  collections,
}: {
  collections: CategoryLink[]
}) {
  const pathname = usePathname()
  const { countryCode } = useParams()
  const [open, setOpen] = useState(false)

  if (!collections.length) {
    return null
  }

  const list = (
    <nav
      aria-label="Categorias"
      data-testid="category-menu"
      className="grid content-start gap-2 bg-[#1e3a5f] p-4 text-[#f6f1df]"
    >
      <p className="font-medium">Categorias</p>
      {collections.map((collection) => {
        const href = `/collections/${collection.handle}`
        const active = pathname === `/${countryCode}${href}`
        return (
          <LocalizedClientLink
            key={collection.id}
            href={href}
            aria-current={active ? "page" : undefined}
            onClick={() => setOpen(false)}
            className={clx(
              "flex min-h-10 items-center rounded-full px-4",
              active
                ? "bg-[#ffe14d] text-[#1a1a1a]"
                : "bg-[#1a1a1a] text-[#ffe14d]"
            )}
          >
            {collection.title}
          </LocalizedClientLink>
        )
      })}
    </nav>
  )

  return (
    <div className="order-1 small:order-2 small:col-start-2 small:row-start-1 small:sticky small:top-16 small:self-start">
      <div className="px-4 pt-4 small:hidden">
        <button
          type="button"
          className="inline-flex min-h-10 items-center rounded-full bg-[#1a1a1a] px-4 text-[#ffe14d]"
          aria-expanded={open}
          onClick={() => setOpen((current) => !current)}
        >
          {open ? "Fechar categorias" : "Categorias"}
        </button>
      </div>
      <div className={clx(open ? "grid" : "hidden", "small:grid")}>{list}</div>
    </div>
  )
}
