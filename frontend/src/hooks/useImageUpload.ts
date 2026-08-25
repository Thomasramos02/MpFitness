import { useState, useCallback } from "react"
import { validateImageFile } from "@/lib/image-validation"
import { uploadImageToCloudinary, ImageUploadResult } from "@/services/cloudinary-service"

interface UseImageUploadOptions {
  maxSizeMB?: number
  allowedMimeTypes?: string[]
  onSuccess?: (result: ImageUploadResult) => void
  onError?: (error: string) => void
  productId?: string
  authToken?: string
}

interface UseImageUploadState {
  isUploading: boolean
  error: string | null
  file: File | null
  preview: string | null
  result: ImageUploadResult | null
}

/**
 * Generic reusable hook for uploading images to Cloudinary
 * Handles validation, upload, preview generation, and error handling
 *
 * @param options - Configuration and callbacks
 * @returns {isUploading, error, file, preview, result, uploadFile, reset}
 *
 * @example
 * const { uploadFile, isUploading, error, preview } = useImageUpload({
 *   maxSizeMB: 5,
 *   onSuccess: (result) => console.log("Uploaded!", result),
 *   onError: (error) => toast.error(error),
 * })
 *
 * const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
 *   if (e.target.files?.[0]) {
 *     uploadFile(e.target.files[0])
 *   }
 * }
 */
export function useImageUpload(options?: UseImageUploadOptions) {
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [result, setResult] = useState<ImageUploadResult | null>(null)

  const uploadFile = useCallback(
    async (fileToUpload: File) => {
      try {
        setIsUploading(true)
        setError(null)
        setResult(null)

        // Validate file
        const validation = validateImageFile(
          fileToUpload,
          options?.maxSizeMB || 5,
          options?.allowedMimeTypes
        )

        if (!validation.isValid) {
          throw new Error(validation.error || "Arquivo inválido.")
        }

        // Store file for reference
        setFile(fileToUpload)

        // Generate preview
        const reader = new FileReader()
        reader.onload = (e) => {
          const previewUrl = e.target?.result as string
          setPreview(previewUrl)
        }
        reader.readAsDataURL(fileToUpload)

        // Upload to backend endpoint
        const uploadResult = await uploadImageToCloudinary(
          fileToUpload,
          options?.productId,
          options?.authToken
        )

        setResult(uploadResult)
        options?.onSuccess?.(uploadResult)
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Erro desconhecido ao enviar imagem."
        setError(errorMessage)
        options?.onError?.(errorMessage)
        setFile(null)
        setPreview(null)
        setResult(null)
      } finally {
        setIsUploading(false)
      }
    },
    [options]
  )

  const reset = useCallback(() => {
    setError(null)
    setFile(null)
    setPreview(null)
    setResult(null)
  }, [])

  return {
    isUploading,
    error,
    file,
    preview,
    result,
    uploadFile,
    reset,
  }
}

/**
 * Simplified hook for product image uploads
 *
 * @example
 * const { uploadFile, isUploading, preview } = useProductImageUpload()
 */
export function useProductImageUpload(options?: UseImageUploadOptions) {
  return useImageUpload({
    ...options,
  })
}

/**
 * Simplified hook for avatar/profile image uploads
 *
 * @example
 * const { uploadFile, isUploading, preview } = useAvatarImageUpload()
 */
export function useAvatarImageUpload(options?: UseImageUploadOptions) {
  return useImageUpload({
    ...options,
  })
}
