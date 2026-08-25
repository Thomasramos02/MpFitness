import type { ProductCategorySlug } from "@/lib/product-categories"

export interface Product {
  id: string
  name: string
  brand: string
  price: number
  originalPrice?: number
  image: string
  category: ProductCategorySlug
  subcategory: string
  rating: number
  reviews: number
  discount?: number
  isNew?: boolean
  isBestSeller?: boolean
  sizes?: string[]
  colors?: string[]
  description: string
  stock: number
  tipoProduto?: string
  isCombo?: boolean
  comboItems?: Array<{
    id: string
    name: string
    price: number
  }>
}

export const categories = [
  { id: "geral", name: "Geral", count: 0 },
  { id: "calcados-esportivos", name: "Calçados esportivos", count: 0 },
  { id: "roupas-academia", name: "Roupas Academia", count: 0 },
  { id: "suplementos", name: "Suplementos", count: 0 },
  { id: "acessorios-esportivos", name: "Acessorios esportivos", count: 0 },
  { id: "equipamentos", name: "Equipamentos", count: 0 },
]



export const brands = [
  "MuscleMax",
  "Olimp",
  "IntegralMedica",
  "MaxTitanium",
  "BodyAction",
  "Probiotica",
  "MPFitness",
  "FitStyle",
  "SpeedRun",
  "CrossPower",
  "IronFeet",
  "UrbanFit",
]
