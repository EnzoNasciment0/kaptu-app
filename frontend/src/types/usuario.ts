export type PerfilUsuario = 'ADMIN' | 'FUNCIONARIO'

/** Representa um usuário de gestão (chefe/admin ou funcionário). */
export interface UsuarioDTO {
  id: number
  nome: string
  email: string
  perfil: PerfilUsuario
  ativo: boolean
  criadoEm: string
}

/** Corpo esperado para criação de funcionário (mock/local por enquanto). */
export interface CriarFuncionarioRequest {
  nome: string
  email: string
  senha: string
  perfil: PerfilUsuario
}
