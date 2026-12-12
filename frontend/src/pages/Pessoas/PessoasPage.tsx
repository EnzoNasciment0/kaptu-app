import { useState } from 'react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button, Icon } from '@/components/ui'
import { FuncionariosTable } from './components/FuncionariosTable'
import { NovoFuncionarioModal } from './components/NovoFuncionarioModal'

/**
 * Tela de Gestão de pessoas / funcionários.
 * Regra de negócio: sem auto-cadastro. O chefe/admin é criado manualmente pelos devs.
 * O admin pode adicionar/remover (desativar) funcionários por esta tela.
 */
export function PessoasPage() {
  const [modalAberto, setModalAberto] = useState(false)

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Equipe e acessos"
        title="Gestão de pessoas"
        description="Gerencie os colaboradores que podem acessar o sistema."
        actions={
          <Button size="lg" onClick={() => setModalAberto(true)}>
            <Icon name="plus" size={16} />
            Adicionar funcionário
          </Button>
        }
      />

      <FuncionariosTable onNovoFuncionario={() => setModalAberto(true)} />

      <NovoFuncionarioModal open={modalAberto} onClose={() => setModalAberto(false)} />
    </div>
  )
}
