export const PRODUCT_CATEGORIES = [
  {
    value: "Geral",
    enumValue: "GERAL",
    slug: "geral",
    label: "Geral",
    fallbackSlugs: [],
  },
  {
    value: "Calçados esportivos",
    enumValue: "CALCADOS_ESPORTIVOS",
    slug: "calcados-esportivos",
    label: "Calçados esportivos",
    fallbackSlugs: ["calcados", "tenis"],
  },
  {
    value: "Roupas Academia",
    enumValue: "ROUPAS_ACADEMIA",
    slug: "roupas-academia",
    label: "Roupas Academia",
    fallbackSlugs: ["roupas"],
  },
  {
    value: "Suplementos",
    enumValue: "SUPLEMENTOS",
    slug: "suplementos",
    label: "Suplementos",
    fallbackSlugs: [],
  },
  {
    value: "Acessorios esportivos",
    enumValue: "ACESSORIOS_ESPORTIVOS",
    slug: "acessorios-esportivos",
    label: "Acessorios esportivos",
    fallbackSlugs: ["acessorios"],
  },
  {
    value: "Equipamentos",
    enumValue: "EQUIPAMENTOS",
    slug: "equipamentos",
    label: "Equipamentos",
    fallbackSlugs: [],
  },
] as const

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number]
export type ProductCategoryValue = ProductCategory["value"]
export type ProductCategorySlug = ProductCategory["slug"]

function normalizeCategoryText(value?: string | null): string {
  return (value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/_/g, "-")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

export function resolveProductCategory(
  value?: string | null,
): ProductCategory {
  const normalized = normalizeCategoryText(value)

  return (
    PRODUCT_CATEGORIES.find((category) => {
      const aliases = [
        category.value,
        category.enumValue,
        category.slug,
        category.label,
        ...category.fallbackSlugs,
      ]

      return aliases.some((alias) => normalizeCategoryText(alias) === normalized)
    }) ||
    PRODUCT_CATEGORIES.find((category) => category.value === "Geral") ||
    PRODUCT_CATEGORIES[0]
  )
}

export function getProductCategoryValue(value?: string | null): ProductCategoryValue {
  return resolveProductCategory(value).value
}

export function getProductCategoryLabel(value?: string | null): string {
  return resolveProductCategory(value).label
}

export function getProductCategorySlug(value?: string | null): ProductCategorySlug {
  return resolveProductCategory(value).slug
}

export function getCategoryHref(category: ProductCategory): string {
  return `/produtos?categoria=${category.slug}`
}
