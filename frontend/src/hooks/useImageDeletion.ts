import { useState, useCallback } from "react"

type DeletionTarget = "product" | "avatar" | "generic"

interface UseImageDeletionOptions {
  onSuccess?: () => void
  onError?: (error: string) => void
}

interface UseImageDeletionState {
  isDeleting: boolean
  error: string | null
  success: boolean
}

/**
 * Hook to handle image deletion via backend
 * Backend is responsible for removing image from Cloudinary
 *
 * @param target - Type of image being deleted (product, avatar, etc)
 * @param options - Callback handlers
 * @returns {isDeleting, error, success, deleteImage}
 *
 * @example
 * const { isDeleting, error, deleteImage } = useImageDeletion("product", {
 *   onSuccess: () => toast("Imagem removida!"),
 *   onError: (err) => toast.error(err),
 * })
 *
 * await deleteImage(productId, publicId)
 */
export function useImageDeletion(
  target: DeletionTarget = "generic",
  options?: UseImageDeletionOptions
) {
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const deleteImage = useCallback(
    async (resourceId: string | number, publicId: string) => {
      try {
        setIsDeleting(true)
        setError(null)
        setSuccess(false)

        if (!resourceId) {
          throw new Error("ID do recurso é obrigatório para deletar imagem.")
        }

        if (!publicId) {
          throw new Error("publicId é obrigatório para deletar imagem do Cloudinary.")
        }

        // Determine endpoint based on target type
        let endpoint = ""
        switch (target) {
          case "product":
            endpoint = `/api/produtos/${resourceId}/imagem`
            break
          case "avatar":
            endpoint = `/api/usuarios/${resourceId}/avatar`
            break
          default:
            endpoint = `/api/imagens/${resourceId}`
        }

        const response = await fetch(endpoint, {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include", // Include cookies for auth
          body: JSON.stringify({ publicId }),
        })

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}))
          throw new Error(
            errorData.message || `Falha ao deletar imagem (${response.status}). Tente novamente.`
          )
        }

        setSuccess(true)
        options?.onSuccess?.()
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Erro desconhecido ao deletar imagem."
        setError(errorMessage)
        options?.onError?.(errorMessage)
      } finally {
        setIsDeleting(false)
      }
    },
    [target, options]
  )

  const reset = useCallback(() => {
    setError(null)
    setSuccess(false)
  }, [])

  return {
    isDeleting,
    error,
    success,
    deleteImage,
    reset,
  }
}

/**
 * Dedicated hook for product image deletion
 * Simpler API when you know it's a product
 *
 * @example
 * const { deleteProductImage } = useProductImageDeletion()
 * await deleteProductImage(productId, publicId)
 */
export function useProductImageDeletion(options?: UseImageDeletionOptions) {
  return useImageDeletion("product", options)
}

/**
 * Dedicated hook for avatar/profile image deletion
 *
 * @example
 * const { deleteAvatarImage } = useAvatarImageDeletion()
 * await deleteAvatarImage(userId, publicId)
 */
export function useAvatarImageDeletion(options?: UseImageDeletionOptions) {
  return useImageDeletion("avatar", options)
}
