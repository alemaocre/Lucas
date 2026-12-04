# 03 - Autenticação

## Objetivo

Login com Google via better-auth e proteção de rotas.

## Checklist

- [x] `app/_lib/auth-client.ts` apontando para a API.
- [x] Página `/auth` com `LoginButton` e redirecionamento se já logado.
- [x] `requireUser` redirecionando para `/auth` sem sessão.
- [x] `ensureUserWithPlan` redirecionando para `/onboarding` sem plano.
- [x] `SignOutButton` funcional.

## Observação

O fluxo de login depende de `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` configurados na API.

## Validação

```bash
pnpm build
```
