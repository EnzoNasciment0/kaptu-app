import type { FiltrosDocumentosApi, PeriodoFluxo } from '@/types'

/**
 * Chaves do React Query num lugar s��.
 * Evita erro de digita��ǜo ao invalidar listas depois de um POST.
 */
export const queryKeys = {
  imoveis: ['imoveis'] as const,
  imovel: (id: number) => ['imoveis', id] as const,
  locatarios: ['locatarios'] as const,
  contratos: ['contratos'] as const,
  contratosAVencer: ['contratos', 'a-vencer'] as const,
  alertas: ['alertas'] as const,
  dashboard: ['dashboard'] as const,
  /** Prefixo de tudo que Ǹ financeiro: invalidar isto recarrega cards, grǭfico e tabela */
  financeiro: ['financeiro'] as const,
  financeiroResumo: ['financeiro', 'resumo'] as const,
  transacoes: ['financeiro', 'transacoes'] as const,
  fluxoMensal: (periodo: PeriodoFluxo) => ['financeiro', 'fluxo-mensal', periodo] as const,
  /** Prefixo de tudo que Ǹ documento: invalidar isto recarrega lista e resumo */
  documentos: ['documentos'] as const,
  documentosResumo: ['documentos', 'resumo'] as const,
  /** S�� os filtros enviados ao backend: busca e pǭgina sǜo aplicadas na tela */
  documentosLista: (filtros: FiltrosDocumentosApi) => ['documentos', 'lista', filtros] as const,
  usuarios: ['usuarios'] as const,
}
