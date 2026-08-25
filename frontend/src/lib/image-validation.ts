/**
 * Image validation and serialization utilities
 */

export type StoredImageData = {
  url: string
  publicId: string
}

/**
 * Validates a file before uploading to Cloudinary
 * @param file - File to validate
 * @param maxSizeMB - Maximum file size in MB (default: 5MB)
 * @param allowedMimeTypes - Allowed MIME types (default: image/*)
 * @returns Object with isValid flag and error message if invalid
 */
export function validateImageFile(
  file: File,
  maxSizeMB: number = 5,
  allowedMimeTypes: string[] = ["image/jpeg", "image/png", "image/webp", "image/gif"]
) {
  const maxSizeBytes = maxSizeMB * 1024 * 1024

  // Check file exists
  if (!file) {
    return {
      isValid: false,
      error: "Nenhum arquivo foi selecionado.",
    }
  }

  // Check file size
  if (file.size > maxSizeBytes) {
    return {
      isValid: false,
      error: `O arquivo é muito grande. Máximo: ${maxSizeMB}MB. Você enviou: ${(file.size / 1024 / 1024).toFixed(2)}MB.`,
    }
  }

  // Check MIME type
  if (!allowedMimeTypes.includes(file.type)) {
    const typesStr = allowedMimeTypes.join(", ")
    return {
      isValid: false,
      error: `Tipo de arquivo inválido. Aceitos: ${typesStr}. Você enviou: ${file.type || "desconhecido"}.`,
    }
  }

  return {
    isValid: true,
    error: null,
  }
}

/**
 * Serializes image data (url + publicId) to JSON string for DB storage
 * @param data - Image data with url and publicId
 * @returns JSON string representation
 */
export function serializeImageData(data: StoredImageData): string {
  try {
    return JSON.stringify({
      url: data.url,
      publicId: data.publicId,
    })
  } catch (error) {
    console.error("[imageValidation] Erro ao serializar dados de imagem:", error)
    throw new Error("Falha ao processar dados da imagem.")
  }
}

/**
 * Deserializes image data from JSON string
 * @param jsonString - JSON string with image data
 * @returns Parsed image data or null if invalid
 */
export function deserializeImageData(jsonString: string | null | undefined): StoredImageData | null {
  if (!jsonString) return null

  try {
    const parsed = JSON.parse(jsonString)

    // Validate structure
    if (!parsed.url || !parsed.publicId) {
      console.warn("[imageValidation] Dados de imagem inválidos:", parsed)
      return null
    }

    return {
      url: parsed.url,
      publicId: parsed.publicId,
    }
  } catch (error) {
    console.error("[imageValidation] Erro ao desserializar dados de imagem:", error)
    return null
  }
}

/**
 * Extracts publicId from stored image JSON
 * Used for deletion operations
 * @param storedImageJson - JSON string from database
 * @returns publicId or null if invalid
 */
export function extractPublicIdFromStoredImage(storedImageJson: string | null | undefined): string | null {
  const data = deserializeImageData(storedImageJson)
  return data?.publicId ?? null
}

/**
 * Validates that image URL is a valid Cloudinary URL
 * @param url - URL to validate
 * @returns true if valid Cloudinary URL
 */
export function isValidCloudinaryUrl(url: string): boolean {
  if (!url) return false
  return url.includes("res.cloudinary.com") || url.includes("cloudinary.com")
}
