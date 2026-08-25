import { getApiBaseUrl } from "@/lib/api"

type BackendUploadResponse = {
  url?: string
  publicId?: string
  error?: string
  message?: string
  detail?: string
  title?: string
}

/**
 * Generic image upload result structure
 */
export type ImageUploadResult = {
  url: string
  publicId: string
}

/**
 * Product-specific result (includes serialized JSON for DB storage)
 */
export type ProductImageUploadResult = ImageUploadResult & {
  storedValue: string
}

/**
 * Error response from image upload/deletion operations
 */
export type ImageOperationError = {
  success: false
  error: string
  details?: unknown
}

/**
 * Upload image through backend endpoint (safer and more reliable than direct Cloudinary)
 * Backend handles Cloudinary credentials and upload
 * @param file - File to upload
 * @param productId - Product ID for backend endpoint
 * @returns ImageUploadResult with url and publicId
 */
export async function uploadImageToCloudinary(
  file: File,
  productId?: string,
  authToken?: string
): Promise<ImageUploadResult> {
  if (!productId) {
    throw new Error("Product ID é obrigatório para upload de imagem")
  }

  const formData = new FormData()
  formData.append("file", file)

  const apiUrl = getApiBaseUrl()
  const uploadUrl = apiUrl
    ? `${apiUrl}/api/produtos/${productId}/upload`
    : `/api/produtos/${productId}/upload`

  try {
    const response = await fetch(uploadUrl, {
      method: "POST",
      headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined,
      body: formData,
    })

    const data = (await response.json().catch(() => null)) as BackendUploadResponse | null

    if (!response.ok) {
      throw new Error(
        data?.error || data?.message || data?.detail || data?.title || "Falha ao enviar imagem. Tente novamente."
      )
    }

    if (!data?.url || !data?.publicId) {
      throw new Error("Resposta inválida do servidor. Faltam campos url ou publicId.")
    }

    return {
      url: data.url,
      publicId: data.publicId,
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Erro desconhecido ao enviar imagem"
    throw new Error(`[Upload] ${errorMessage}`)
  }
}
