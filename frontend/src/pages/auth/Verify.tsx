import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { toast } from '@/components/ui/sonner'
import { useVerifyEmail } from '@/hooks/useAuth'
import AuthLayout from '@/components/AuthLayout'
import { useSearchParams, Link } from 'react-router-dom'

const schema = z.object({ email: z.string().email(), token: z.string().min(1) })

export default function VerifyPage() {
  const [params] = useSearchParams()
  const email = params.get('email') || ''
  const token = params.get('token') || ''

  const form = useForm<{ email: string; token: string}>({
    resolver: zodResolver(schema),
    defaultValues: { email, token },
  })
  const verify = useVerifyEmail()

  const onSubmit = form.handleSubmit(async (values) => {
    await verify.mutateAsync(values, {
      onSuccess: () => toast.success('Email verified. You can now login.'),
      onError: (e: any) => toast.error(e.message ?? 'Verification failed'),
    })
  })

  return (
    <AuthLayout title="Verify email" subtitle="Confirm your email to unlock all features">
      <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-muted-foreground mb-1">Email</label>
            <Input type="email" {...form.register('email')} />
            {form.formState.errors.email && (
              <p className="text-sm text-destructive mt-1">{form.formState.errors.email.message}</p>
            )}
          </div>
          <div>
            <label className="block text-sm text-muted-foreground mb-1">Token</label>
            <Input {...form.register('token')} />
            {form.formState.errors.token && (
              <p className="text-sm text-destructive mt-1">{form.formState.errors.token.message}</p>
            )}
          </div>
          <Button type="submit" className="w-full" disabled={verify.isPending}>
            {verify.isPending ? 'Verifying...' : 'Verify email'}
          </Button>
      </form>
      <div className="text-sm text-muted-foreground mt-4">
        Go to <Link to="/auth/login" className="text-primary">login</Link>
      </div>
    </AuthLayout>
  )
}


