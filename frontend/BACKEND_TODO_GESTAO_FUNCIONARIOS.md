# BACKEND TODO - Tela de Gest?o de Funcion?rios (/pessoas)

Documento para o respons?vel pelo backend implementar o que falta para a tela **Gest?o de pessoas / funcion?rios** funcionar com dados reais (hoje o front usa mock local).

> Escopo: este arquivo ? s? documenta??o. Nenhum endpoint/backend foi implementado aqui.

## 1. Status atual (front-end)

- Tela: `/pessoas` (`frontend/src/pages/Pessoas/PessoasPage.tsx`)
- Componentes:
  - `frontend/src/pages/Pessoas/components/FuncionariosTable.tsx` (lista, busca, filtro ativo/inativo, a??o remover/reativar)
  - `frontend/src/pages/Pessoas/components/NovoFuncionarioModal.tsx` (popup "Adicionar funcion?rio")
- Dados: **mock em mem?ria** em `frontend/src/services/usuarioService.ts` (`usuariosDb`), com delay simulado.
- Hooks React Query: `frontend/src/hooks/useUsuarios.ts` (`useUsuarios`, `useCreateFuncionario`, `useToggleUsuarioAtivo`).
- Tipos: `frontend/src/types/usuario.ts`.
- Integra??o real pendente est? marcada com `// TODO: integrar com API` em `frontend/src/services/usuarioService.ts`.

### Regras de neg?cio j? refletidas no front
- **Sem auto-cadastro.**
- O usu?rio **ADMIN/chefe ? criado manualmente pelos devs** (seed/migration/script).
- Admin pode **adicionar funcion?rio** e **remover/reativar acesso** (desativa??o/reativa??o, n?o exclus?o f?sica).
- O admin principal **n?o pode ser desativado** pela tela.
- Perfil criado pelo popup: sempre `FUNCIONARIO`.

## 2. Pr?-requisito: autentica??o/autoriza??o

A tela s? funciona com seguran?a real ap?s existir auth. Sem auth, qualquer um poderia chamar os endpoints.

- Implementar login/sess?o (ver `frontend/BACKEND_TODO_LOGIN.md`).
- Exigir usu?rio autenticado em todos os endpoints de gest?o de usu?rios.
- Exigir perfil **ADMIN** para criar/desativar/reativar/listar usu?rios de gest?o (ou ao menos para a??es de escrita; definir pol?tica).
- O front ainda precisa ser ajustado para enviar token no Axios (`frontend/src/services/api.ts` interceptor) e tratar 401/403.

## 3. Contrato de API esperado pelo front

Base URL do front: `VITE_API_URL` + `/api/v1` (ex.: `http://localhost:8080/api/v1`).

### 3.1 Listar usu?rios
- **M?todo/rota:** `GET /api/v1/usuarios`
- **Auth:** Bearer token (ADMIN)
- **Query params (opcionais, futuro):** `busca`, `ativo`, `perfil`, `page`, `size`
- **Resposta 200 (JSON):**
```json
[
  {
    "id": 1,
    "nome": "Marina Costa",
    "email": "marina.costa@fundacao.org.br",
    "perfil": "ADMIN",
    "ativo": true,
    "criadoEm": "2026-01-10"
  }
]
```
- **Erros:** 401 n?o autenticado, 403 sem permiss?o.

**Mapeamento front:** `usuarioService.listar()` -> usado por `useUsuarios()` -> tabela.

### 3.2 Criar funcion?rio
- **M?todo/rota:** `POST /api/v1/usuarios/funcionarios`
- **Auth:** Bearer token (ADMIN)
- **Body (JSON):**
```json
{
  "nome": "Ana Souza",
  "email": "ana.souza@fundacao.org.br",
  "senha": "SenhaTemporaria123",
  "perfil": "FUNCIONARIO"
}
```
- **Resposta 201 (JSON):** objeto `UsuarioDTO` criado (mesmo formato do item da lista).
- **Erros:**
  - 400 valida??o (campos obrigat?rios/formato/senha curta)
  - 401 n?o autenticado
  - 403 usu?rio autenticado n?o ? ADMIN
  - 409 e-mail j? cadastrado (recomendado; pode ser 400 se padronizado, mas o front precisa tratar)

**Mapeamento front:** `usuarioService.criarFuncionario(request)` -> `useCreateFuncionario()` -> `NovoFuncionarioModal.tsx`.

### 3.3 Desativar usu?rio (remover acesso)
- **M?todo/rota:** `PATCH /api/v1/usuarios/{id}/desativar`
- **Auth:** Bearer token (ADMIN)
- **Body:** vazio
- **Resposta:** `200` com `UsuarioDTO` atualizado **ou** `204 No Content` (se 204, o front deve ser ajustado para refetch; hoje ele espera objeto no mock, mas a invalida??o por React Query j? cobre se o service retornar void).
- **Erros:** 401, 403, 404 n?o encontrado, 409/400 regra de neg?cio.

**Mapeamento front:** `usuarioService.alternarAtivo()` chama ativar/desativar conforme estado atual.

### 3.4 Ativar usu?rio (reativar acesso)
- **M?todo/rota:** `PATCH /api/v1/usuarios/{id}/ativar`
- **Auth:** Bearer token (ADMIN)
- **Body:** vazio
- **Resposta:** `200` com `UsuarioDTO` atualizado **ou** `204 No Content`.
- **Erros:** 401, 403, 404.

> Observa??o: o front hoje alterna localmente. Ao integrar, manter a sem?ntica: bot?o "Remover acesso" => desativar; "Reativar" => ativar.

## 4. DTOs / shape esperado

### UsuarioDTO (resposta)
| Campo | Tipo | Obrigat?rio | Observa??o |
|---|---|---:|---|
| `id` | number (long) | sim | id do usu?rio |
| `nome` | string | sim | nome exibido |
| `email` | string | sim | e-mail institucional |
| `perfil` | `"ADMIN" \| "FUNCIONARIO"` | sim | enum |
| `ativo` | boolean | sim | controla acesso |
| `criadoEm` | string (date `YYYY-MM-DD` ou datetime ISO) | sim | front formata com `formatDate` |

**Importante:** nunca retornar `senhaHash`/senha.

### CriarFuncionarioRequest (request)
| Campo | Tipo | Obrigat?rio | Valida??o |
|---|---|---:|---|
| `nome` | string | sim | trim, min 3 (front valida) |
| `email` | string | sim | formato e-mail, normalizar lowercase/trim |
| `senha` | string | sim | min 8 (front valida); definir pol?tica no back |
| `perfil` | `"FUNCIONARIO"` (ou enum) | sim | no fluxo da tela ser? FUNCIONARIO; back deve rejeitar cria??o indevida |

## 5. Regras de neg?cio / valida??es (back-end)

- Apenas **ADMIN** autenticado pode criar/listar/desativar/reativar funcion?rios.
- N?o permitir **auto-cadastro** p?blico.
- `email` ?nico (case-insensitive). Normalizar antes de salvar/consultar.
- Senha armazenada com hash seguro (BCrypt/jBCrypt; j? usado no projeto).
- N?o expor hash de senha em nenhuma resposta.
- N?o permitir desativar o pr?prio admin logado sem regra expl?cita (recomendado bloquear).
- N?o permitir desativar o **?ltimo ADMIN ativo**.
- Usu?rio `ativo=false` n?o pode autenticar.
- Ao criar funcion?rio: `ativo=true`, `perfil=FUNCIONARIO` (ou validar o solicitado conforme regra).
- Tratar conflito de e-mail com mensagem clara (409).

## 6. Modelagem / banco (refer?ncia)

O backend j? possui entidades/reposit?rio/servi?o base:
- `backend/src/main/java/br/fmc/kaptu/domain/Usuario.java` (base, `ativo`, `nome`, `email`, `senhaHash`, `criadoEm` via `EntidadeBase`)
- `backend/src/main/java/br/fmc/kaptu/domain/Funcionario.java`
- `backend/src/main/java/br/fmc/kaptu/domain/Administrador.java`
- `backend/src/main/java/br/fmc/kaptu/repository/UsuarioRepository.java`
- `backend/src/main/java/br/fmc/kaptu/service/UsuarioService.java` (j? tem `criarFuncionario`, `ativar`, `desativar` no dom?nio)

O que falta principalmente:
- Controller REST (`/api/v1/usuarios`) e DTOs web.
- Integra??o da regra de "solicitante ADMIN" com auth real (hoje service recebe `solicitante` no dom?nio).
- Endpoint(s) REST para ativar/desativar (ou alternar).
- Seed/forma oficial de criar o ADMIN chefe manualmente (script SQL/migration/config de bootstrap), sem endpoint p?blico.
- Garantir constraint/?ndice de e-mail ?nico normalizado (j? existe constraint; confirmar comportamento com normaliza??o).

## 7. Tratamento de erros

Usar o padr?o existente (`ErroRespostaDTO` / `GlobalExceptionHandler`).

Sugest?es de mensagens:
- 400: "Dados inv?lidos." / detalhes por campo
- 401: "N?o autenticado."
- 403: "Apenas administradores podem gerenciar funcion?rios."
- 404: "Usu?rio n?o encontrado."
- 409: "E-mail j? cadastrado."

## 8. CORS / configura??o

- Liberar origem do front em `APP_CORS_ALLOWED_ORIGINS` (Railway/prod) para o dom?nio do front.
- Permitir m?todos `GET, POST, PATCH, OPTIONS` e header `Authorization`/`Content-Type`.

## 9. Como o front deve ser ligado (quando API existir)

Arquivo principal: `frontend/src/services/usuarioService.ts`.

- Trocar `listar()` por `api.get<UsuarioDTO[]>('/usuarios')`.
- Trocar `criarFuncionario()` por `api.post<UsuarioDTO>('/usuarios/funcionarios', request)`.
- Trocar `alternarAtivo()` por duas chamadas (ativar/desativar) ou endpoint de toggle. Exemplo:
  - se estiver ativo: `PATCH /usuarios/{id}/desativar`
  - se estiver inativo: `PATCH /usuarios/{id}/ativar`
- Remover mock (`usuariosDb`, `delay`, valida??es duplicadas no client quando o back assumir).
- Tratar 401/403 no cliente (redirect/login/feedback).

## 10. Checklist de aceite (backend)

- [ ] `GET /api/v1/usuarios` retorna lista sem `senhaHash`.
- [ ] `POST /api/v1/usuarios/funcionarios` cria funcion?rio com senha hasheada e `ativo=true`.
- [ ] `POST` rejeita e-mail duplicado (409) e payload inv?lido (400).
- [ ] `POST/PATCH/GET` exigem auth; somente ADMIN.
- [ ] `PATCH /desativar` desativa funcion?rio e impede login.
- [ ] `PATCH /ativar` reativa funcion?rio.
- [ ] N?o permite desativar ADMIN principal / ?ltimo admin ativo.
- [ ] CORS permite o front de produ??o.
- [ ] Admin inicial existe (criado manualmente pelos devs / seed controlado).
- [ ] Testes de servi?o/controller cobrindo permiss?es e conflitos.

## 11. Refer?ncias no c?digo

- Front (mock/consumo): `frontend/src/services/usuarioService.ts`, `frontend/src/hooks/useUsuarios.ts`, `frontend/src/types/usuario.ts`
- Tela: `frontend/src/pages/Pessoas/PessoasPage.tsx`, `frontend/src/pages/Pessoas/components/FuncionariosTable.tsx`, `frontend/src/pages/Pessoas/components/NovoFuncionarioModal.tsx`
- Backend existente (base): `backend/src/main/java/br/fmc/kaptu/domain/Usuario.java`, `Funcionario.java`, `Administrador.java`, `service/UsuarioService.java`, `repository/UsuarioRepository.java`, `web/handler/GlobalExceptionHandler.java`
- Login/auth relacionado: `frontend/BACKEND_TODO_LOGIN.md`
