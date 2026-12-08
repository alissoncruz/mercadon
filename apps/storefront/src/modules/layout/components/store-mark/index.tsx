import { STORE_NAME } from "@lib/util/site"
import Image from "next/image"

export default function StoreMark() {
  return (
    <span className="inline-flex items-center gap-x-2">
      <Image
        src="/lua-delivery.jpg"
        alt={STORE_NAME}
        width={32}
        height={32}
        className="h-8 w-8 rounded-full object-cover"
      />
      <span>{STORE_NAME}</span>
    </span>
  )
}
