import { useState, type FormEvent } from 'react'
import { Button, FormError, Icon, Input, Modal } from '@/components/ui'
import { fieldClass, labelClass } from '@/components/ui/fieldStyles'
import { useCreateFuncionario } from '@/hooks'
import type { CriarFuncionarioRequest } from '@/types'
import { cn } from '@/utils/cn'

interface Props {
  open: boolean
  onClose: () => void
}

interface Campos {
  nome: string
  email: string
  senha: string
  confirmarSenha: string
}

type Erros = Partial<Record<keyof Campos, string>>

const inicial: Campos = {
  nome: '',
  email: '',
  senha: '',
  confirmarSenha: '',
}

function validar(form: Campos): Erros {
  const erros: Erros = {}
  const nome = form.nome.trim()
  const email = form.email.trim()

  if (!nome) erros.nome = 'Informe o nome.'
  else if (nome.length < 3) erros.nome = 'O nome deve ter pelo menos 3 caracteres.'

  if (!email) erros.email = 'Informe o e-mail institucional.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) erros.email = 'Informe um e-mail válido.'

  if (!form.senha) erros.senha = 'Informe uma senha inicial.'
  else if (form.senha.length < 8) erros.senha = 'A senha deve ter pelo menos 8 caracteres.'

  if (!form.confirmarSenha) erros.confirmarSenha = 'Confirme a senha.'
  else if (form.confirmarSenha !== form.senha) erros.confirmarSenha = 'As senhas não conferem.'

  return erros
}

export function NovoFuncionarioModal({ open, onClose }: Props) {
  return open ? <Formulario onClose={onClose} /> : null
}

function Formulario({ onClose }: { onClose: () => void }) {
  const criar = useCreateFuncionario()
  const [form, setForm] = useState<Campos>(inicial)
  const [erros, setErros] = useState<Erros>({})
  const [mostrarSenha, setMostrarSenha] = useState(false)

  function set<K extends keyof Campos>(campo: K, valor: Campos[K]) {
    setForm((prev) => ({ ...prev, [campo]: valor }))
    setErros((prev) => ({ ...prev, [campo]: undefined }))
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    const next = validar(form)
    if (Object.keys(next).length > 0) {
      setErros(next)
      return
    }

    const payload: CriarFuncionarioRequest = {
      nome: form.nome.trim(),
      email: form.email.trim(),
      senha: form.senha,
      perfil: 'FUNCIONARIO',
    }

    criar.mutate(payload, {
      onSuccess: () => {
        setForm(inicial)
        onClose()
      },
    })
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Adicionar funcionário"
      description="Crie o acesso de um colaborador. O usuário poderá entrar com o e-mail e a senha inicial."
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={criar.isPending}>
            Cancelar
          </Button>
          <Button type="submit" form="form-novo-funcionario" loading={criar.isPending}>
            Adicionar funcionário
          </Button>
        </>
      }
    >
      <form id="form-novo-funcionario" onSubmit={submit} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Input
            label="Nome completo"
            placeholder="Ex.: Ana Souza"
            value={form.nome}
            onChange={(e) => set('nome', e.target.value)}
            error={erros.nome}
            autoComplete="off"
          />
        </div>

        <div className="sm:col-span-2">
          <Input
            label="E-mail institucional"
            type="email"
            placeholder="nome@fundacao.org.br"
            value={form.email}
            onChange={(e) => set('email', e.target.value)}
            error={erros.email}
            autoComplete="off"
            inputMode="email"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="novo-funcionario-senha" className={labelClass}>
              Senha inicial
            </label>
            <button
              type="button"
              onClick={() => setMostrarSenha((v) => !v)}
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-primary-text hover:text-primary"
              aria-controls="novo-funcionario-senha"
              aria-pressed={mostrarSenha}
            >
              <Icon name={mostrarSenha ? 'eyeOff' : 'eye'} size={14} />
              {mostrarSenha ? 'Ocultar' : 'Mostrar'}
            </button>
          </div>
          <input
            id="novo-funcionario-senha"
            type={mostrarSenha ? 'text' : 'password'}
            placeholder="Mínimo 8 caracteres"
            value={form.senha}
            onChange={(e) => set('senha', e.target.value)}
            aria-invalid={!!erros.senha}
            aria-describedby={erros.senha ? 'novo-funcionario-senha-error' : undefined}
            className={cn(fieldClass(!!erros.senha))}
            autoComplete="new-password"
          />
          {erros.senha ? (
            <span id="novo-funcionario-senha-error" className="text-xs text-danger">
              {erros.senha}
            </span>
          ) : (
            <span className="text-xs text-subtle">Use uma senha temporária e oriente a troca no primeiro acesso.</span>
          )}
        </div>

        <Input
          label="Confirmar senha"
          type={mostrarSenha ? 'text' : 'password'}
          placeholder="Repita a senha"
          value={form.confirmarSenha}
          onChange={(e) => set('confirmarSenha', e.target.value)}
          error={erros.confirmarSenha}
          autoComplete="new-password"
        />

        <div className="sm:col-span-2 rounded-xl border border-[#ece7f4] bg-[#faf8fd] px-4 py-3 text-xs leading-5 text-muted">
          Sem auto-cadastro: o administrador cria os acessos. O chefe/admin principal é criado manualmente pelos devs.
        </div>
      </form>
      <FormError error={criar.error} />
    </Modal>
  )
}
