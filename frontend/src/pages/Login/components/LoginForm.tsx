import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Icon } from '@/components/ui'
import { fieldClass, labelClass } from '@/components/ui/fieldStyles'
import { paths } from '@/routes/paths'
import { cn } from '@/utils/cn'

interface LoginValues {
  email: string
  senha: string
  manterConectado: boolean
}

interface FieldErrors {
  email?: string
  senha?: string
  geral?: string
}

const initialValues: LoginValues = {
  email: '',
  senha: '',
  manterConectado: false,
}

function validate(values: LoginValues): FieldErrors {
  const errors: FieldErrors = {}
  const email = values.email.trim()

  if (!email) {
    errors.email = 'Informe seu e-mail institucional.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Informe um e-mail válido.'
  }

  if (!values.senha) {
    errors.senha = 'Informe sua senha.'
  }

  return errors
}

/**
 * Formulário de autenticação.
 * Sem auto-cadastro: usuários são criados manualmente pelos devs/admin.
 */
export function LoginForm() {
  const navigate = useNavigate()
  const [values, setValues] = useState<LoginValues>(initialValues)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [forgotMessage, setForgotMessage] = useState('')

  function setField<K extends keyof LoginValues>(field: K, value: LoginValues[K]) {
    setValues((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: undefined, geral: undefined }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setForgotMessage('')

    const nextErrors = validate(values)
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setLoading(true)
    try {
      await signIn(values)
      navigate(paths.visaoGeral, { replace: true })
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Não foi possível entrar. Tente novamente.'
      setErrors({ geral: message })
    } finally {
      setLoading(false)
    }
  }

  function handleForgotPassword() {
    // TODO: integrar com API - fluxo de recuperação de senha (ex.: POST /auth/forgot-password)
    setForgotMessage(
      'Recuperação de senha indisponível no momento. Contate o administrador do sistema.',
    )
  }

  return (
    <form className="mt-8 space-y-5" onSubmit={handleSubmit} noValidate>
      <div className="space-y-1.5">
        <label htmlFor="login-email" className={labelClass}>
          E-mail institucional
        </label>
        <div className="relative">
          <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#a59fb3]">
            <Icon name="mail" size={18} />
          </span>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="username"
            inputMode="email"
            placeholder="nome@fundacao.org.br"
            value={values.email}
            onChange={(e) => setField('email', e.target.value)}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? 'login-email-error' : undefined}
            className={cn(fieldClass(!!errors.email), 'pl-10')}
          />
        </div>
        {errors.email && (
          <p id="login-email-error" className="text-xs text-danger" role="alert">
            {errors.email}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-3">
          <label htmlFor="login-senha" className={labelClass}>
            Senha
          </label>
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-primary-text transition-colors hover:text-primary"
            aria-controls="login-senha"
            aria-pressed={showPassword}
          >
            <Icon name={showPassword ? 'eyeOff' : 'eye'} size={15} />
            {showPassword ? 'Ocultar' : 'Mostrar'}
          </button>
        </div>
        <div className="relative">
          <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#a59fb3]">
            <Icon name="lock" size={18} />
          </span>
          <input
            id="login-senha"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Digite sua senha"
            value={values.senha}
            onChange={(e) => setField('senha', e.target.value)}
            aria-invalid={!!errors.senha}
            aria-describedby={errors.senha ? 'login-senha-error' : undefined}
            className={cn(fieldClass(!!errors.senha), 'pl-10 pr-11')}
          />
        </div>
        {errors.senha && (
          <p id="login-senha-error" className="text-xs text-danger" role="alert">
            {errors.senha}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-[#4a4160]">
          <input
            type="checkbox"
            name="manterConectado"
            checked={values.manterConectado}
            onChange={(e) => setField('manterConectado', e.target.checked)}
            className="size-4 cursor-pointer rounded border-[#cfc6e2] text-primary accent-[#4b22ba] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          />
          <span>Manter conectado</span>
        </label>

        <button
          type="button"
          onClick={handleForgotPassword}
          className="cursor-pointer text-sm font-medium text-primary-text transition-colors hover:text-primary hover:underline"
        >
          Esqueci minha senha
        </button>
      </div>

      {forgotMessage && (
        <p className="rounded-xl border border-[#e6e0f0] bg-primary-soft/60 px-4 py-3 text-sm text-[#4a4160]" role="status">
          {forgotMessage}
        </p>
      )}

      {errors.geral && (
        <p className="rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger" role="alert">
          {errors.geral}
        </p>
      )}

      <div className="pt-2">
        <Button type="submit" fullWidth size="lg" loading={loading}>
          Entrar no sistema
        </Button>
      </div>

      <p className="pt-2 text-center text-xs leading-5 text-subtle">
        Acesso exclusivo para colaboradores autorizados.
      </p>
    </form>
  )
}

async function signIn(_values: LoginValues): Promise<void> {
  // TODO: integrar com API - autenticação real
  // Endpoint esperado: POST /api/v1/auth/login
  // Body: { email: string, senha: string }
  // Resposta esperada: { token: string, usuario: { id, nome, email, perfil } }
  // Após integrar: persistir token (sessionStorage/localStorage conforme "manter conectado"),
  // configurar Authorization no cliente HTTP e buscar dados do usuário autenticado.
  await new Promise((resolve) => setTimeout(resolve, 700))
}
