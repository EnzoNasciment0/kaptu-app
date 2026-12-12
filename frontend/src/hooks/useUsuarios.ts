import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { usuarioService } from '@/services'
import type { CriarFuncionarioRequest } from '@/types'
import { queryKeys } from './queryKeys'

export function useUsuarios() {
  return useQuery({
    queryKey: queryKeys.usuarios,
    queryFn: usuarioService.listar,
  })
}

export function useCreateFuncionario() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: CriarFuncionarioRequest) => usuarioService.criarFuncionario(request),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.usuarios }),
  })
}

export function useToggleUsuarioAtivo() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => usuarioService.alternarAtivo(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.usuarios }),
  })
}
