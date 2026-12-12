import type { UsuarioDTO } from '@/types'

/**
 * Usuários de exemplo (mock local).
 * Regra de negócio: chefe/admin é criado manualmente pelos devs; aqui só para visualização.
 */
export const mockUsuarios: UsuarioDTO[] = [
  {
    id: 1,
    nome: 'Marina Costa',
    email: 'marina.costa@fundacao.org.br',
    perfil: 'ADMIN',
    ativo: true,
    criadoEm: '2026-01-10',
  },
  {
    id: 2,
    nome: 'Carlos Menezes',
    email: 'carlos.menezes@fundacao.org.br',
    perfil: 'FUNCIONARIO',
    ativo: true,
    criadoEm: '2026-02-14',
  },
  {
    id: 3,
    nome: 'Juliana Alves',
    email: 'juliana.alves@fundacao.org.br',
    perfil: 'FUNCIONARIO',
    ativo: true,
    criadoEm: '2026-03-02',
  },
  {
    id: 4,
    nome: 'Rafael Souza',
    email: 'rafael.souza@fundacao.org.br',
    perfil: 'FUNCIONARIO',
    ativo: false,
    criadoEm: '2025-11-20',
  },
]
