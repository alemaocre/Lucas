# CLAUDE.md

Orientações para agentes de IA (opencode / Claude Code) neste repositório.

## Stack

- Node.js 24 (ES modules)
- pnpm 10.30.0
- TypeScript 5 strict
- Next.js 16 (App Router, Turbopack) e React 19
- Tailwind CSS v4 e shadcn/ui (componentes locais em `components/ui`)
- better-auth para autenticação
- Orval para client tipado a partir do Swagger da API
- nuqs para estado em query string
- AI SDK para o chat com o personal trainer

## Comandos

```bash
pnpm dev                    # Servidor de desenvolvimento
pnpm build                  # Build de produção + typecheck
pnpm lint                   # ESLint
pnpm exec orval             # Regenera o client tipado a partir do Swagger
pnpm exec prettier --write .# Formatação
```

## MCPs

- SEMPRE use Context7 para buscar documentações atualizadas.
- SEMPRE use o Figma MCP para consultar estilos das telas, quando disponível.
- Use o Chrome DevTools MCP para validar a interface, quando disponível.

## Regras obrigatórias

- Os arquivos em `.claude/rules/` (`general.md`, `typescript.md`, `react.md`, `api.md`) são obrigatórios.
- Nunca edite manualmente `app/_lib/api/fetch-generated/`; ele é gerado pelo Orval.
- Toda chamada de API no servidor deve usar `ensureUserWithPlan` / `requireUser` e repassar `requestHeaders`.
- Nunca faça commit sem autorização explícita do usuário.
- Siga Conventional Commits quando autorizado a commitar.

## Estrutura de diretórios

```
app/
  _components/          Componentes compartilhados (nav, chat, cards)
  _lib/                 auth-client, server-auth, fetch customizado, utilitários
  _lib/api/fetch.ts     Mutator usado pelo Orval
  _lib/api/fetch-generated/  Client tipado gerado (não editar)
  auth/                 Página de login
  onboarding/           Boas-vindas + abre o chat automaticamente
  workout-plans/        Lista de plano, dias e exercícios
  stats/                Estatísticas e heatmap
  profile/              Perfil do usuário
components/ui/          Componentes shadcn/ui locais
```

## Variáveis de ambiente

- `NEXT_PUBLIC_API_URL`: URL base da API (ex.: `http://localhost:8080`).
- `NEXT_PUBLIC_BASE_URL`: URL base do frontend (usada pelo better-auth).
