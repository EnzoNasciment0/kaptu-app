# BACKEND_TODO_LOGIN

Checklist do que falta no back-end para a tela **Login** (/login) funcionar com dados reais.
Escopo: apenas documentação (nenhum item foi implementado no back-end).

## Contexto importante (confirmado pelo produto)
- Não existe auto-cadastro.
- O usuário do chefe/admin é criado manualmente pelos devs.
- O chefe poderá adicionar/remover funcionários pela gestão de pessoas (tela futura).
- Hoje o back-end não possui endpoints de autenticação/autorização e o front não possui guarda de rota.

## 1) Autenticação (login)

- [ ] **Endpoint**: POST /api/v1/auth/login
  - **Onde fazer (back-end)**:
    - ackend/src/main/java/br/fmc/kaptu/web/AuthController.java (novo)
    - ackend/src/main/java/br/fmc/kaptu/service/AuthService.java (novo) / reutilizar UsuarioService
    - ackend/src/main/java/br/fmc/kaptu/web/dto/LoginRequest.java (novo)
    - ackend/src/main/java/br/fmc/kaptu/web/dto/LoginResponse.java (novo)
    - ackend/src/main/java/br/fmc/kaptu/repository/UsuarioRepository.java (já existe; avaliar busca por e-mail)
  - **Requisição (contrato esperado pelo front)**:
    - Headers: Content-Type: application/json
    - Body JSON:
      `json
      {
        "email": "nome@fundacao.org.br",
        "senha": "string"
      }
      `
  - **Resposta (sucesso)** 200 OK:
    `json
    {
      "token": "<jwt-ou-token-de-sessao>",
      "tipoToken": "Bearer",
      "expiraEm": 3600,
      "usuario": {
        "id": 1,
        "nome": "Nome do Usuário",
        "email": "nome@fundacao.org.br",
        "perfil": "ADMIN"
      }
    }
    `
  - **Erros esperados**:
    - 400 validação (campos ausentes/formato inválido) — padrão ErroRespostaDTO
    - 401 credenciais inválidas (mensagem genérica, sem revelar se e-mail existe)
    - 500 erro interno — padrão ErroRespostaDTO
  - **Regras de negócio / validações**:
    - email obrigatório, normalizado (trim/lowercase) e válido.
    - senha obrigatória.
    - Comparar senha com hash (BCrypt/jBCrypt; o projeto já possui jbcrypt no pom.xml).
    - Não diferenciar mensagem de "usuário inexistente" vs "senha errada".
    - (Opcional, mas recomendado) limitar tentativas / rate limit.
  - **Autenticação/permissão**: endpoint público.
  - **Onde o front consome (mock hoje)**:
    - rontend/src/pages/Login/components/LoginForm.tsx → função signIn()
    - // TODO: integrar com API - autenticação real (POST /api/v1/auth/login).

## 2) Sessão / usuário autenticado (necessário após login)

- [ ] **Endpoint**: GET /api/v1/auth/me
  - **Onde fazer**: AuthController.java / serviço de usuário.
  - **Requisição**: header Authorization: Bearer <token>.
  - **Resposta** 200 OK:
    `json
    {
      "id": 1,
      "nome": "Nome do Usuário",
      "email": "nome@fundacao.org.br",
      "perfil": "ADMIN"
    }
    `
  - **Erros**: 401 não autenticado/expirado.
  - **Front (futuro ponto de integração)**: carregar usuário real para substituir rontend/src/config/app.ts (ppConfig.usuario) e o rodapé da sidebar.
  - **Dependência**: depende do item (1).

- [ ] **Endpoint (recomendado)**: POST /api/v1/auth/logout
  - Invalidação de sessão/token (se houver refresh token/sessão server-side).
  - **Front**: ainda não há ação de logout; necessário quando houver autenticação real.

## 3) Recuperação de senha ("Esqueci minha senha")

- [ ] **Endpoint (definir)**: POST /api/v1/auth/forgot-password
  - **Requisição**: { "email": "nome@fundacao.org.br" }
  - **Resposta**: 202/200 sempre com mensagem genérica (não revelar existência do e-mail).
  - **Regra**: como não há auto-cadastro, pode ser fluxo de reset por admin/token por e-mail (definir com o time).
  - **Onde o front consome**: rontend/src/pages/Login/components/LoginForm.tsx → handleForgotPassword() (hoje mostra mensagem local; // TODO).
  - **Prioridade**: menor que login; pode ser tratado operacionalmente no MVP ("contatar admin").

## 4) Infra/segurança de autenticação (back-end)

- [ ] Definir estratégia de auth (JWT stateless recomendado, dado o front SPA).
- [ ] Adicionar dependências de segurança no ackend/pom.xml (ex.: Spring Security / JWT) — *alteração de back-end, fora deste escopo*.
- [ ] Configurar CORS + regras de autorização por rota/perfil.
- [ ] Proteger endpoints existentes (/api/v1/**) conforme perfis (ADMIN/chefe, FUNCIONARIO etc.), mantendo /auth/login público.
- [ ] Criar seed/migration para usuário chefe inicial (criação manual pelos devs, conforme combinado).

## 5) Banco de dados / modelo

- [ ] Confirmar modelo Usuario/Funcionario (ackend/src/main/java/br/fmc/kaptu/domain/usuario/*) para suportar:
  - email único (índice/constraint), senhaHash, perfil/role, tivo, timestamps.
- [ ] Migration para constraints/índices de autenticação (se faltarem).
- [ ] Seed do usuário chefe (manual/dev), sem endpoint de auto-cadastro.

## 6) Contrato de erro (padronização)
- [ ] Manter o padrão existente web/dto/ErroRespostaDTO.java / GlobalExceptionHandler (mensagem, status, erro, caminho, dataHora) para erros de auth também, pois o front (rontend/src/services/api.ts) já lê mensagem.

## Ordem sugerida (dependências)
1. Modelagem/seed do usuário chefe + hash de senha.
2. POST /api/v1/auth/login (bloqueia uso real da tela de login).
3. Mecanismo de token/JWT + GET /api/v1/auth/me.
4. Proteção dos demais endpoints por perfil.
5. orgot-password / logout (pode vir depois).

## Observações
- O front atual navega para / após "login" mockado; ao integrar, deve persistir token, configurar Authorization no Axios (rontend/src/services/api.ts) e tratar 401 globalmente.
- Nenhuma alteração de banco/back-end foi feita neste trabalho (apenas front-end).
