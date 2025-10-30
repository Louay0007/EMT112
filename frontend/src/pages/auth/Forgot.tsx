import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { forgotSchema, type ForgotInput, useForgotPassword } from '@/hooks/useAuth'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { toast } from '@/components/ui/sonner'
import { Link } from 'react-router-dom'
import AuthLayout from '@/components/AuthLayout'

export default function ForgotPage() {
  const form = useForm<ForgotInput>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: '' },
  })
  const forgot = useForgotPassword()

  const onSubmit = form.handleSubmit(async (values) => {
    await forgot.mutateAsync(values, {
      onSuccess: () => toast.success('If the email exists, a reset link has been sent.'),
      onError: (e: any) => toast.error(e.message ?? 'Request failed'),
    })
  })

  return (
    <AuthLayout title="Forgot password" subtitle="We’ll send you a secure link to reset it">
      <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-muted-foreground mb-1">Email</label>
            <Input type="email" placeholder="you@example.com" {...form.register('email')} />
            {form.formState.errors.email && (
              <p className="text-sm text-destructive mt-1">{form.formState.errors.email.message}</p>
            )}
          </div>
          <Button type="submit" className="w-full" disabled={forgot.isPending}>
            {forgot.isPending ? 'Sending...' : 'Send reset link'}
          </Button>
      </form>
      <div className="text-sm text-muted-foreground mt-4">
        Remembered it? <Link to="/auth/login" className="text-primary">Back to login</Link>
      </div>
    </AuthLayout>
  )
}


