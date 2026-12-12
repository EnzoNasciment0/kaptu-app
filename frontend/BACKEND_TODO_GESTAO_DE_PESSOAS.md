# BACKEND_TODO_GESTAO_DE_PESSOAS

Checklist do que falta no back-end para a tela **Gestão de pessoas** (/pessoas) e o popup **Adicionar funcionário** funcionarem com dados reais.
Escopo: apenas documentação (nenhum item foi implementado no back-end).

## Contexto importante (confirmado pelo produto)
- Não existe auto-cadastro.
- O usuário do **chefe/admin é criado manualmente pelos devs**.
- O chefe pode **adicionar e remover (desativar)** funcionários.
- Hoje o back-end possui domínio Usuario/Funcionario e UsuarioService, mas **não possui controller/endpoint REST** para gestão de usuários nem autenticação/autorização.
- O front-end desta tela está usando **mock local em memória** (rontend/src/services/usuarioService.ts).

## 1) Listar usuários/funcionários

- [ ] **Endpoint**: GET /api/v1/usuarios
  - **Onde fazer (back-end)**:
    - ackend/src/main/java/br/fmc/kaptu/web/UsuarioController.java (novo)
    - ackend/src/main/java/br/fmc/kaptu/service/UsuarioService.java (ajustar/expandir)
    - ackend/src/main/java/br/fmc/kaptu/repository/UsuarioRepository.java (já existe)
    - ackend/src/main/java/br/fmc/kaptu/web/dto/UsuarioDTO.java (novo)
  - **Requisição**:
    - Query params sugeridos: usca?, tivo?, perfil?, page?, size? (paginação opcional; no MVP pode retornar lista simples)
    - Header: Authorization: Bearer <token> (quando auth existir)
  - **Resposta** 200 OK (exemplo):
    `json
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
    `
  - **Erros**: 401 não autenticado, 403 sem permissão, 500 padrão ErroRespostaDTO.
  - **Regras**: não expor senhaHash; retornar apenas dados necessários.
  - **Onde o front consome (mock hoje)**:
    - rontend/src/services/usuarioService.ts → listar()
    - rontend/src/hooks/useUsuarios.ts → useUsuarios()
    - rontend/src/pages/Pessoas/components/FuncionariosTable.tsx

## 2) Criar funcionário (popup "Adicionar funcionário")

- [ ] **Endpoint**: POST /api/v1/usuarios/funcionarios
  - **Onde fazer (back-end)**:
    - ackend/src/main/java/br/fmc/kaptu/web/UsuarioController.java
    - ackend/src/main/java/br/fmc/kaptu/service/UsuarioService.java (já possui criarFuncionario, mas exige solicitante no domínio)
    - ackend/src/main/java/br/fmc/kaptu/web/dto/UsuarioCreateRequest.java (novo)
  - **Requisição (contrato esperado pelo front)**:
    - Headers: Content-Type: application/json, Authorization: Bearer <token>
    - Body:
      `json
      {
        "nome": "Ana Souza",
        "email": "ana.souza@fundacao.org.br",
        "senha": "SenhaTemporaria123",
        "perfil": "FUNCIONARIO"
      }
      `
  - **Resposta** 201 Created (exemplo):
    `json
    {
      "id": 10,
      "nome": "Ana Souza",
      "email": "ana.souza@fundacao.org.br",
      "perfil": "FUNCIONARIO",
      "ativo": true,
      "criadoEm": "2026-05-20"
    }
    `
  - **Erros**:
    - 400 validação (nome/e-mail/senha inválidos)
    - 401 não autenticado
    - 403 sem permissão (apenas admin)
    - 409 e-mail já cadastrado (ou 400, mas padronizar)
    - 500 padrão ErroRespostaDTO
  - **Regras de negócio / validações**:
    - Apenas **ADMIN** pode criar funcionário (regra já existe no UsuarioService).
    - E-mail único, normalizado (trim/lowercase).
    - Senha com política mínima (definir; front valida >= 8).
    - Senha deve ser persistida como hash (BCrypt/jBCrypt já usado).
    - Sem auto-cadastro público.
  - **Autenticação/permissão**: ADMIN.
  - **Onde o front consome (mock hoje)**:
    - rontend/src/services/usuarioService.ts → criarFuncionario()
    - rontend/src/hooks/useUsuarios.ts → useCreateFuncionario()
    - rontend/src/pages/Pessoas/components/NovoFuncionarioModal.tsx

## 3) Remover acesso / desativar funcionário

- [ ] **Endpoint**: PATCH /api/v1/usuarios/{id}/desativar (e opcionalmente /ativar)
  - **Onde fazer**:
    - ackend/src/main/java/br/fmc/kaptu/web/UsuarioController.java
    - ackend/src/main/java/br/fmc/kaptu/service/UsuarioService.java (já tem tivar/desativar, mas falta regra de permissão por solicitante)
  - **Requisição**: Authorization: Bearer <token>; sem body (ou body vazio).
  - **Resposta**:
    - opção A: 200 OK com usuário atualizado
    - opção B: 204 No Content
  - **Erros**: 401, 403, 404 usuário não encontrado, 409/400 regra de negócio.
  - **Regras de negócio**:
    - Apenas ADMIN pode desativar/ativar.
    - Não permitir desativar o próprio admin logado sem confirmação/regra explícita.
    - Não permitir desativar o último ADMIN ativo.
    - Usuário desativado não pode autenticar.
  - **Onde o front consome (mock hoje)**:
    - rontend/src/services/usuarioService.ts → lternarAtivo()
    - rontend/src/hooks/useUsuarios.ts → useToggleUsuarioAtivo()
    - rontend/src/pages/Pessoas/components/FuncionariosTable.tsx (ação "Remover acesso"/"Reativar")

## 4) Autenticação/autorização (pré-requisito para uso real)

- [ ] Implementar login/sessão (POST /api/v1/auth/login, GET /api/v1/auth/me) — ver rontend/BACKEND_TODO_LOGIN.md.
- [ ] Proteger endpoints de usuários com autenticação + role ADMIN.
- [ ] No front, configurar envio de token no Axios (rontend/src/services/api.ts) e tratar 401/403.

## 5) Banco de dados / modelo

- [ ] Confirmar constraints no modelo Usuario:
  - email único (já existe), índice/normalização.
  - tivo, 
ome, senhaHash, 	ipo_usuario (SINGLE_TABLE) já existem.
  - campo de auditoria (criadoEm) existe em EntidadeBase; expor no DTO.
- [ ] Seed/migration do usuário ADMIN chefe (criado manualmente pelos devs).
- [ ] Definir política de senha e eventual troca obrigatória no primeiro acesso (futuro).

## 6) Contrato de erro
- [ ] Usar ErroRespostaDTO / GlobalExceptionHandler já existentes para erros de validação, permissão e conflito.
- [ ] Mensagens claras para: e-mail duplicado, permissão negada, usuário não encontrado.

## Ordem sugerida
1. Auth/login + usuário admin seed (bloqueia segurança real).
2. GET /api/v1/usuarios (lista).
3. POST /api/v1/usuarios/funcionarios (popup adicionar).
4. PATCH /api/v1/usuarios/{id}/desativar|ativar (remover/reativar acesso).
5. Paginação/filtros/auditoria (se necessário).

## Observações
- O front atual não tem controle de permissão real; ele apenas reflete a regra de produto na UI.
- "Remover acesso" foi implementado no front como **desativação** (reversível) para segurança; exclusão física pode ser avaliada separadamente.
- Nenhuma alteração de banco/back-end foi feita neste trabalho.
