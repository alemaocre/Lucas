# 01 - Setup do projeto

## Objetivo

Criar a base do frontend Next.js consumindo a API de treinos.

## Checklist

- [x] Projeto Next.js 16 + React 19 + TypeScript em `bootcamp-treinos-frontend`.
- [x] Tailwind CSS v4 configurado.
- [x] Dependências: better-auth, orval, nuqs, dayjs, react-hook-form, zod, AI SDK, streamdown, lucide-react, radix.
- [x] `.env` e `.env.example` com `NEXT_PUBLIC_API_URL` e `NEXT_PUBLIC_BASE_URL`.
- [x] Alias `@/` e utilitário `cn` em `lib/utils.ts`.
- [x] `orval.config.ts` importando `defineConfig` de `"orval"`.
- [x] Client tipado gerado em `app/_lib/api/fetch-generated/`.

## Validação

```bash
pnpm build
pnpm lint
```
