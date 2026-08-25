// @ts-nocheck

import { apiFetch } from '@/lib/api'
import { forgotPassword, resetPassword } from '@/services/auth-service'

jest.mock('@/lib/api')

describe('Auth service', () => {
  beforeEach(() => {
    ;(apiFetch as jest.Mock).mockReset()
  })

  test('forgotPassword calls API endpoint', async () => {
    ;(apiFetch as jest.Mock).mockResolvedValue({})
    await forgotPassword('user@example.com')
    expect(apiFetch).toHaveBeenCalledWith('/api/auth/forgot-password', expect.objectContaining({ method: 'POST' }))
  })

  test('resetPassword calls API endpoint', async () => {
    ;(apiFetch as jest.Mock).mockResolvedValue({})
    await resetPassword('token-xyz', 'newPass123')
    expect(apiFetch).toHaveBeenCalledWith('/api/auth/reset-password', expect.objectContaining({ method: 'POST' }))
  })
})
