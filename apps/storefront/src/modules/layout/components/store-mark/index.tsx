import { STORE_NAME } from "@lib/util/site"

export default function StoreMark() {
  return (
    <span className="inline-flex items-center gap-x-2">
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
        <path
          d="M8 20c6 2 12-2 14-8 1-4-1-7-4-8-1 4-2 8-6 11-3 2-4 4-4 5z"
          fill="#ffe14d"
          stroke="#1a1a1a"
          strokeWidth="1.5"
        />
      </svg>
      <span>{STORE_NAME}</span>
    </span>
  )
}
