'use client'

import { toast } from 'sonner'

export const useSonnerToast = () => {
  return {
    toastSuccess: (message: string, description?: string) => {
      toast.success(message, { description, duration: 3000 })
    },
    toastError: (message: string, description?: string) => {
      toast.error(message, { description, duration: 3000 })
    },
    toastWarning: (message: string, description?: string) => {
      toast.warning(message, { description, duration: 3000 })
    },
    toastInfo: (message: string, description?: string) => {
      toast.info(message, { description, duration: 3000 })
    },
  }
}
