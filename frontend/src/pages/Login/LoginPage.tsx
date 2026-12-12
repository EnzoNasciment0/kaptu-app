import { LoginBrandPanel, MobileBrandHeader } from './components/LoginBrandPanel'
import { LoginForm } from './components/LoginForm'

/**
 * Tela de login (acesso de colaboradores).
 * Usuários não se auto-cadastram: o chefe/admin tem usuário criado manualmente
 * pelos devs e gerencia funcionários pelo sistema.
 */
export function LoginPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="flex min-h-screen flex-col lg:flex-row">
        <LoginBrandPanel />

        <main className="flex min-w-0 flex-1 flex-col">
          <MobileBrandHeader />

          <div className="flex flex-1 items-center justify-center px-6 py-10 sm:px-10 lg:px-12 xl:px-20">
            <div className="w-full max-w-[480px]">
              <div className="mb-8">
                <p className="text-[11px] leading-4 font-semibold tracking-[1.6px] text-eyebrow uppercase">
                  Acesse sua conta
                </p>
                <h2 className="mt-3 text-[34px] leading-[1.1] font-semibold tracking-[-1.2px] text-text">
                  Bem-vindo de volta
                </h2>
                <p className="mt-3 text-[15px] leading-7 text-muted">
                  Entre para acessar o sistema de gestão da Fundação.
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-8">
                <LoginForm />
              </div>

              <p className="mt-6 text-center text-xs text-subtle">
                Kaptu — sistema integrado de gestão patrimonial e documental.
              </p>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
