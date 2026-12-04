# 02 - Integração com a API

## Objetivo

Consumir o Swagger da API com tipos gerados e autenticação por cookie.

## Checklist

- [x] Mutator `app/_lib/api/fetch.ts` genérico (`customFetch<T>`) retornando `{ data, status, headers }`.
- [x] `credentials: "include"` e URL base via `NEXT_PUBLIC_API_URL`.
- [x] `app/_lib/server-auth.ts` com `requireUser` e `ensureUserWithPlan`.
- [x] Repasse de `headers()` do Next para chamadas no servidor.
- [x] Tratamento de `status !== 200` com `notFound()`.
- [x] `next.config.ts` com `images.remotePatterns` para imagens da API e Google.

## Validação

```bash
pnpm exec orval
pnpm build
```
