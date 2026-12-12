import { Route, Routes } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { DashboardPage } from '@/pages/Dashboard/DashboardPage'
import { AcervoPage } from '@/pages/Acervo/AcervoPage'
import { FinanceiroPage } from '@/pages/Financeiro/FinanceiroPage'
import { GestaoImobiliariaPage } from '@/pages/GestaoImobiliaria/GestaoImobiliariaPage'
import { LoginPage } from '@/pages/Login/LoginPage'
import { NotFoundPage } from '@/pages/NotFound/NotFoundPage'
import { PessoasPage } from '@/pages/Pessoas/PessoasPage'
import { paths } from './paths'

/**
 * Login fica fora do AppLayout (sem sidebar/header).
 * As demais rotas seguem abertas (o sistema ainda nao tem autenticacao real).
 */
export function AppRoutes() {
  return (
    <Routes>
      <Route path={paths.login} element={<LoginPage />} />
      <Route element={<AppLayout />}>
        <Route path={paths.visaoGeral} element={<DashboardPage />} />
        <Route path={paths.gestaoImobiliaria} element={<GestaoImobiliariaPage />} />
        <Route path={paths.acervo} element={<AcervoPage />} />
        <Route path={paths.financeiro} element={<FinanceiroPage />} />
        <Route path={paths.pessoas} element={<PessoasPage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
