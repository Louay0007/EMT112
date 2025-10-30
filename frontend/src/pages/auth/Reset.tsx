import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { resetSchema, type ResetInput, useResetPassword } from '@/hooks/useAuth'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { toast } from '@/components/ui/sonner'
import { useSearchParams, Link } from 'react-router-dom'
import AuthLayout from '@/components/AuthLayout'

export default function ResetPage() {
  const [params] = useSearchParams()
  const token = params.get('token') || ''
  const form = useForm<ResetInput>({
    resolver: zodResolver(resetSchema),
    defaultValues: { token, newPassword: '' },
    values: { token, newPassword: form?.getValues('newPassword') ?? '' } as any,
  })
  const reset = useResetPassword()

  const onSubmit = form.handleSubmit(async (values) => {
    await reset.mutateAsync(values, {
      onSuccess: () => toast.success('Password updated. You can now login.'),
      onError: (e: any) => toast.error(e.message ?? 'Reset failed'),
    })
  })

  return (
    <AuthLayout title="Reset password" subtitle="Choose a strong new password">
      <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-muted-foreground mb-1">New password</label>
            <Input type="password" placeholder="••••••••" {...form.register('newPassword')} />
            {form.formState.errors.newPassword && (
              <p className="text-sm text-destructive mt-1">{form.formState.errors.newPassword.message}</p>
            )}
          </div>
          <input type="hidden" {...form.register('token')} />
          <Button type="submit" className="w-full" disabled={reset.isPending}>
            {reset.isPending ? 'Updating...' : 'Update password'}
          </Button>
      </form>
      <div className="text-sm text-muted-foreground mt-4">
        Back to <Link to="/auth/login" className="text-primary">login</Link>
      </div>
    </AuthLayout>
  )
}


