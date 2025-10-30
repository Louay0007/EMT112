import { ReactNode } from 'react'
import { Link } from 'react-router-dom'

type AuthLayoutProps = {
  title: string
  subtitle?: string
  children: ReactNode
  footer?: ReactNode
}

export default function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background relative overflow-hidden">
      {/* Left panel - dark, distinct from hero */}
      <div className="hidden lg:block bg-primary text-primary-foreground relative pattern-grid-dark spotlight">
        <div className="absolute inset-0 opacity-40" />
        <div className="h-full w-full flex items-center justify-center p-16">
          <div className="max-w-md w-full">
            {/* IEEE logo from public folder */}
            <div className="mb-10">
              <div className="inline-flex items-center justify-center rounded-xl p-3 bg-[#0b2a66] shadow-glow">
                <img src="/ieeelogo.png" alt="IEEE Logo" className="h-20 w-auto object-contain" style={{ background: 'transparent' }} />
              </div>
            </div>
            <h1 className="text-5xl font-display font-bold leading-tight mb-6">
              Welcome to
              <br />
              <span className="text-indigo-200">IEEE Event ToolBox</span>
            </h1>
            <p className="text-indigo-200/80 leading-relaxed text-lg">
              Manage events with speed and clarity. Designed for organizers and attendees alike.
            </p>
            <div className="mt-10 grid grid-cols-3 gap-6">
              {[
                { k: '10K+', v: 'Events' },
                { k: '50K+', v: 'Users' },
                { k: '99%', v: 'Satisfaction' },
              ].map((s) => (
                <div key={s.k} className="text-center">
                  <div className="text-2xl font-display font-bold text-white">{s.k}</div>
                  <div className="text-xs text-indigo-200/80">{s.v}</div>
                </div>
              ))}
            </div>
            <div className="mt-10">
            </div>
          </div>
        </div>
      </div>

      {/* Right panel: form card */}
      <div className="flex items-center justify-center p-6 sm:p-12 bg-gradient-secondary relative">
        <div className="absolute inset-0 pointer-events-none pattern-grid opacity-40" />
        <div className="relative w-full max-w-md bg-gradient-card backdrop-blur-glass rounded-3xl shadow-float p-8 border border-white/40">
          <div className="mb-6">
            <h2 className="text-2xl font-semibold text-foreground">{title}</h2>
            {subtitle && <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>}
          </div>
          {children}
          {footer && <div className="mt-6">{footer}</div>}
        </div>
      </div>
    </div>
  )
}


