"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import type { Product } from "@/lib/products-data"
import { getCatalogProducts } from "@/services/products-service"

interface UseCatalogProductsResult {
  products: Product[]
  loading: boolean
  error: string | null
}

export function useCatalogProducts(): UseCatalogProductsResult {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const isActiveRef = useRef(true)

  const loadProducts = useCallback(async () => {
    try {
      const items = await getCatalogProducts()

      if (isActiveRef.current) {
        setProducts(items)
        setError(null)
      }
    } catch (requestError) {
      if (isActiveRef.current) {
        setError(requestError instanceof Error ? requestError.message : "Falha ao carregar produtos")
      }
    } finally {
      if (isActiveRef.current) {
        setLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    isActiveRef.current = true
    void loadProducts()

    return () => {
      isActiveRef.current = false
    }
  }, [loadProducts])

  return { products, loading, error }
}
