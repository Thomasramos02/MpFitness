import { getApiBaseUrl } from "@/lib/api"
import type { Product } from "@/lib/products-data"
import { brands } from "@/lib/products-data"
import { getProductCategorySlug } from "@/lib/product-categories"

export const DEFAULT_PRODUCT_IMAGE =
  "https://images.unsplash.com/photo-1546483875-ad9014c88eba?w=400&h=400&fit=crop"

export function resolveBrand(productName: string): string {
  const normalizedName = productName.toLowerCase()
  const foundBrand = brands.find((brand) =>
    normalizedName.includes(brand.toLowerCase()),
  )
  return foundBrand || "MPFitness"
}

export type StoredProductImage = {
  url: string
  publicId?: string | null
}

function parseStoredProductImage(image?: string | null): StoredProductImage | null {
  if (!image) {
    return null
  }

  const trimmedImage = image.trim()
  if (!trimmedImage.startsWith("{")) {
    return null
  }

  try {
    const parsed = JSON.parse(trimmedImage) as {
      url?: unknown
      publicId?: unknown
    }

    if (typeof parsed.url === "string" && parsed.url.trim()) {
      return {
        url: parsed.url.trim(),
        publicId:
          typeof parsed.publicId === "string" && parsed.publicId.trim()
            ? parsed.publicId.trim()
            : null,
      }
    }
  } catch {
    return null
  }

  return null
}

export function serializeStoredProductImage(
  image?: StoredProductImage | null,
): string | null {
  if (!image?.url) {
    return null
  }

  return JSON.stringify({
    url: image.url,
    publicId: image.publicId ?? null,
  })
}

export function parseNumber(value: number | string | null | undefined): number {
  if (typeof value === "number") {
    return value
  }

  if (typeof value === "string") {
    const parsed = Number(value)
    if (!Number.isNaN(parsed)) {
      return parsed
    }
  }

  return 0
}

export function resolveProductImage(image?: string | null): string {
  const storedImage = parseStoredProductImage(image)
  if (storedImage?.url) {
    return storedImage.url
  }

  if (!image) {
    return DEFAULT_PRODUCT_IMAGE
  }

  const trimmedImage = image.trim()
  if (/^https?:\/\//i.test(trimmedImage) || /^data:/i.test(trimmedImage)) {
    return trimmedImage
  }

  const normalizedPath = trimmedImage.startsWith("/") ? trimmedImage : `/${trimmedImage}`
  return `${getApiBaseUrl()}${normalizedPath}`
}

export function resolveProductPrice(
  baseValue: number | string | null | undefined,
  promotionalValue?: number | string | null,
): { price: number; originalPrice?: number; discount?: number } {
  const basePrice = parseNumber(baseValue)
  const promoPrice = parseNumber(promotionalValue)
  const hasPromotion = promoPrice > 0 && promoPrice < basePrice

  return {
    price: hasPromotion ? promoPrice : basePrice,
    originalPrice: hasPromotion ? basePrice : undefined,
    discount:
      hasPromotion && basePrice > 0
        ? Math.round(((basePrice - promoPrice) / basePrice) * 100)
        : undefined,
  }
}

export function resolveProductCategory(category?: string | null): Product["category"] {
  return getProductCategorySlug(category)
}

export function resolveDefaultSubcategory(category: Product["category"]): string {
  if (category === "geral") {
    return "Geral"
  }

  if (category === "roupas-academia") {
    return "Camisetas"
  }

  if (category === "calcados-esportivos") {
    return "Treino"
  }

  if (category === "acessorios-esportivos") {
    return "Luvas"
  }

  if (category === "equipamentos") {
    return "Halteres"
  }

  return "Proteinas"
}
