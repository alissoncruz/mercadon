"use server"

import { sdk } from "@lib/config"
import { getAuthHeaders, getCacheOptions, getCacheTag, getCartId } from "./cookies"
import { HttpTypes } from "@medusajs/types"
import { revalidateTag } from "next/cache"

function pixRequestError(error: unknown): never {
  if (error instanceof Error && error.message) {
    throw new Error(error.message)
  }
  throw new Error("Não foi possível gerar o Pix agora. Tente de novo em instantes.")
}

export const listCartPaymentMethods = async (regionId: string) => {
  const headers = {
    ...(await getAuthHeaders()),
  }

  const next = {
    ...(await getCacheOptions("payment_providers")),
    revalidate: 0,
  }

  return sdk.client
    .fetch<HttpTypes.StorePaymentProviderListResponse>(
      `/store/payment-providers`,
      {
        method: "GET",
        query: { region_id: regionId },
        headers,
        next,
      }
    )
    .then(({ payment_providers }) =>
      payment_providers.sort((a, b) => {
        return a.id > b.id ? 1 : -1
      })
    )
    .catch(() => {
      return null
    })
}

export type PixChargeView = {
  charge_id?: string
  status: string
  qr_code?: string
  qr_code_base64?: string
  amount_cents?: number
  expires_at?: string
  order_id?: string | null
}

export async function createCartPixCharge(cartId?: string) {
  const id = cartId || (await getCartId())
  if (!id) {
    throw new Error("No existing cart found when creating a Pix charge")
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  return sdk.client
    .fetch<PixChargeView>(`/store/carts/${id}/pix`, {
      method: "POST",
      headers,
    })
    .then(async (charge) => {
      const cartCacheTag = await getCacheTag("carts")
      revalidateTag(cartCacheTag, { expire: 0 })
      return charge
    })
    .catch(pixRequestError)
}

export async function retrieveCartPixCharge(cartId?: string) {
  const id = cartId || (await getCartId())
  if (!id) {
    throw new Error("No existing cart found when reading a Pix charge")
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  return sdk.client
    .fetch<PixChargeView>(`/store/carts/${id}/pix`, {
      method: "GET",
      headers,
      cache: "no-store",
    })
    .catch(pixRequestError)
}
