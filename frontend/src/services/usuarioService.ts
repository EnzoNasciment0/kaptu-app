import { mockUsuarios } from '@/mocks/usuarios'
import type { CriarFuncionarioRequest, UsuarioDTO } from '@/types'

/**
 * Serviço de usuários/funcionários (FRONT-END MOCK).
 *
 * TODO: integrar com API
 * Endpoints esperados (a definir no back-end):
 * - GET    /api/v1/usuarios                -> listar usuários
 * - POST   /api/v1/usuarios/funcionarios   -> criar funcionário (perfil ADMIN cria)
 * - PATCH  /api/v1/usuarios/:id/ativar     -> ativar usuário
 * - PATCH  /api/v1/usuarios/:id/desativar  -> desativar/remover acesso
 *
 * Observação: autenticação/autorização ainda não existem no back-end.
 */

let usuariosDb: UsuarioDTO[] = [...mockUsuarios]

function delay<T>(value: T, ms = 350): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), ms))
}

function nextId(): number {
  return usuariosDb.reduce((max, u) => Math.max(max, u.id), 0) + 1
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

export const usuarioService = {
  async listar(): Promise<UsuarioDTO[]> {
    // TODO: integrar com API - GET /api/v1/usuarios
    return delay([...usuariosDb].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')))
  },

  async criarFuncionario(request: CriarFuncionarioRequest): Promise<UsuarioDTO> {
    // TODO: integrar com API - POST /api/v1/usuarios/funcionarios
    const email = normalizeEmail(request.email)
    const nome = request.nome.trim()

    if (!nome) throw new Error('Informe o nome do funcionário.')
    if (!email) throw new Error('Informe o e-mail institucional.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Informe um e-mail válido.')
    if (!request.senha || request.senha.length < 8) {
      throw new Error('A senha deve ter pelo menos 8 caracteres.')
    }
    if (usuariosDb.some((u) => normalizeEmail(u.email) === email)) {
      throw new Error('Este e-mail já está cadastrado.')
    }

    const novo: UsuarioDTO = {
      id: nextId(),
      nome,
      email,
      perfil: request.perfil,
      ativo: true,
      criadoEm: new Date().toISOString().slice(0, 10),
    }
    usuariosDb = [novo, ...usuariosDb]
    return delay(novo)
  },

  async alternarAtivo(id: number): Promise<UsuarioDTO> {
    // TODO: integrar com API - PATCH /api/v1/usuarios/:id/ativar|desativar
    const atual = usuariosDb.find((u) => u.id === id)
    if (!atual) throw new Error('Usuário não encontrado.')
    if (atual.perfil === 'ADMIN') {
      throw new Error('O usuário administrador não pode ser desativado por aqui.')
    }
    const atualizado: UsuarioDTO = { ...atual, ativo: !atual.ativo }
    usuariosDb = usuariosDb.map((u) => (u.id === id ? atualizado : u))
    return delay(atualizado)
  },
}
