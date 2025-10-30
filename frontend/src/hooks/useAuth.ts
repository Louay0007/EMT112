import { useMutation } from '@tanstack/react-query'
import { z } from 'zod'
import api, { setAuthToken } from '@/services/api'

// Schemas for auth forms
const passwordPolicy = z
  .string()
  .min(6, 'Minimum 6 characters')
  .max(50, 'Maximum 50 characters')
  .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/, 'Must contain uppercase, lowercase and a number')

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6, 'Minimum 6 characters'),
})

export const registerSchema = z.object({
  name: z.string().min(2, 'Enter your full name'),
  email: z.string().email(),
  password: passwordPolicy,
})

export const forgotSchema = z.object({ email: z.string().email() })

export const resetSchema = z.object({ token: z.string(), newPassword: passwordPolicy })

export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.infer<typeof registerSchema>
export type ForgotInput = z.infer<typeof forgotSchema>
export type ResetInput = z.infer<typeof resetSchema>

export function useLogin() {
  return useMutation({
    mutationFn: async (data: LoginInput) => {
      const res = await api.post('/auth/login', data)
      const token: string | undefined = res.data?.accessToken
      if (token) setAuthToken(token)
      return res.data
    },
  })
}

export function useRegister() {
  return useMutation({
    mutationFn: async (data: RegisterInput) => {
      const res = await api.post('/auth/register', data)
      const token: string | undefined = res.data?.accessToken
      if (token) setAuthToken(token)
      return res.data
    },
  })
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: async (data: ForgotInput) => {
      const res = await api.post('/auth/forgot-password', data)
      return res.data
    },
  })
}

export function useResetPassword() {
  return useMutation({
    mutationFn: async (data: ResetInput) => {
      const res = await api.post('/auth/reset-password', data)
      return res.data
    },
  })
}

export function useVerifyEmail() {
  return useMutation({
    mutationFn: async (data: { email: string; token: string }) => {
      const res = await api.post('/auth/verify-email', data)
      return res.data
    },
  })
}


