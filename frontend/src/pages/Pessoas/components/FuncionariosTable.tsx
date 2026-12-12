import { useMemo, useState } from 'react'
import { Badge, Button, Card, Icon, MetricCard, QueryState, SearchInput, Table, Td, Th, Tr } from '@/components/ui'
import { useToggleUsuarioAtivo, useUsuarios } from '@/hooks'
import type { UsuarioDTO } from '@/types'
import { formatDate, formatNumber } from '@/utils/format'

interface Props {
  onNovoFuncionario: () => void
}

export function FuncionariosTable({ onNovoFuncionario }: Props) {
  const { data = [], isLoading, error, refetch } = useUsuarios()
  const toggleAtivo = useToggleUsuarioAtivo()
  const [busca, setBusca] = useState('')
  const [status, setStatus] = useState<'todos' | 'ativos' | 'inativos'>('todos')
  const [acaoId, setAcaoId] = useState<number | null>(null)

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase('pt-BR')
    return data.filter((u) => {
      const matchBusca =
        !termo ||
        u.nome.toLocaleLowerCase('pt-BR').includes(termo) ||
        u.email.toLocaleLowerCase('pt-BR').includes(termo)
      const matchStatus =
        status === 'todos' || (status === 'ativos' ? u.ativo : !u.ativo)
      return matchBusca && matchStatus
    })
  }, [data, busca, status])

  const total = data.length
  const ativos = data.filter((u) => u.ativo).length
  const admins = data.filter((u) => u.perfil === 'ADMIN').length

  async function handleAlternar(usuario: UsuarioDTO) {
    if (usuario.perfil === 'ADMIN') return
    const ok = window.confirm(
      usuario.ativo
        ? `Remover acesso de ${usuario.nome}? O usu?rio ficar? inativo.`
        : `Reativar acesso de ${usuario.nome}?`,
    )
    if (!ok) return
    setAcaoId(usuario.id)
    toggleAtivo.mutate(usuario.id, { onSettled: () => setAcaoId(null) })
  }

  return (
    <div className="space-y-6">
      <section aria-label="Indicadores" className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <MetricCard
          label="Pessoas cadastradas"
          icon="users"
          iconBg="bg-icon-violet"
          iconColor="text-primary"
          value={formatNumber(total)}
          detail={`${formatNumber(ativos)} ${ativos === 1 ? 'ativo' : 'ativos'}`}
          isLoading={isLoading}
        />
        <MetricCard
          label="Funcionários ativos"
          icon="person"
          iconBg="bg-icon-lilac"
          iconColor="text-primary"
          value={formatNumber(ativos)}
          detail={`${formatNumber(total - ativos)} inativo(s)`}
          isLoading={isLoading}
        />
        <MetricCard
          label="Administradores"
          icon="building"
          iconBg="bg-icon-yellow"
          iconColor="text-[#a07a00]"
          value={formatNumber(admins)}
          detail="Criados manualmente pelos devs"
          isLoading={isLoading}
        />
      </section>

      <Card className="p-0">
        <div className="flex flex-col gap-4 border-b border-divider px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
            <div className="w-full sm:max-w-sm">
              <SearchInput
                label="Buscar funcionário"
                placeholder="Buscar por nome ou e-mail"
                value={busca}
                onChange={setBusca}
              />
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="filtro-status-usuario" className="text-sm text-muted">
                Status
              </label>
              <select
                id="filtro-status-usuario"
                value={status}
                onChange={(e) => setStatus(e.target.value as 'todos' | 'ativos' | 'inativos')}
                className="h-10 rounded-xl border border-[#e1dbee] bg-surface px-3 text-sm text-text outline-none focus:border-primary focus:ring-3 focus:ring-primary/15"
              >
                <option value="todos">Todos</option>
                <option value="ativos">Ativos</option>
                <option value="inativos">Inativos</option>
              </select>
            </div>
          </div>

          <Button onClick={onNovoFuncionario}>
            <Icon name="plus" size={16} />
            Adicionar funcionário
          </Button>
        </div>

        <QueryState
          isLoading={isLoading}
          error={error instanceof Error ? error : null}
          isEmpty={!isLoading && !error && filtrados.length === 0}
          emptyMessage={data.length === 0 ? 'Nenhum funcionário cadastrado.' : 'Nenhum resultado para os filtros.'}
          onRetry={() => refetch()}
        >
          <Table>
            <thead>
              <tr>
                <Th>Nome</Th>
                <Th>E-mail</Th>
                <Th>Perfil</Th>
                <Th>Status</Th>
                <Th>Criado em</Th>
                <Th className="text-right">Ações</Th>
              </tr>
            </thead>
            <tbody>
              {filtrados.map((usuario) => {
                const isAdmin = usuario.perfil === 'ADMIN'
                const busy = toggleAtivo.isPending && acaoId === usuario.id
                return (
                  <Tr key={usuario.id}>
                    <Td>
                      <div className="flex items-center gap-3">
                        <div className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-semibold text-primary-text">
                          {iniciais(usuario.nome)}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-text">{usuario.nome}</p>
                          <p className="truncate text-xs text-subtle">
                            {isAdmin ? 'Acesso principal' : 'Colaborador'}
                          </p>
                        </div>
                      </div>
                    </Td>
                    <Td className="text-muted">{usuario.email}</Td>
                    <Td>
                      <Badge variant={isAdmin ? 'info' : 'neutral'}>
                        {isAdmin ? 'Administrador' : 'Funcionário'}
                      </Badge>
                    </Td>
                    <Td>
                      <Badge variant={usuario.ativo ? 'success' : 'warning'}>
                        {usuario.ativo ? 'Ativo' : 'Inativo'}
                      </Badge>
                    </Td>
                    <Td className="text-muted">{formatDate(usuario.criadoEm)}</Td>
                    <Td className="text-right">
                      {isAdmin ? (
                        <span className="text-xs text-subtle">Gerenciado pelos devs</span>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleAlternar(usuario)}
                          disabled={busy}
                          className={usuario.ativo ? 'text-[#a63a2b] hover:bg-danger/5' : 'text-primary-text'}
                        >
                          {busy ? 'Salvando...' : usuario.ativo ? 'Remover acesso' : 'Reativar'}
                        </Button>
                      )}
                    </Td>
                  </Tr>
                )
              })}
            </tbody>
          </Table>
        </QueryState>
      </Card>
    </div>
  )
}

function iniciais(nome: string): string {
  const partes = nome.trim().split(/\s+/).filter(Boolean)
  const primeira = partes[0]?.[0] ?? ''
  const ultima = partes.length > 1 ? partes[partes.length - 1]?.[0] ?? '' : ''
  return (primeira + ultima).toUpperCase()
}
