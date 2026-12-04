# 07 - Stats, Perfil e Onboarding

## Objetivo

Estatísticas com heatmap, dados da conta e primeiro acesso com o chat.

## Checklist

- [x] `/stats` com treinos concluídos, taxa de conclusão, tempo total e sequência.
- [x] `StatCard` com tons (padrão, muted, destructive).
- [x] `Heatmap` dos últimos três meses com legenda.
- [x] `/profile` com avatar, nome, e-mail e logout.
- [x] `/onboarding` com boas-vindas e `OpenChatOnMount`.
- [x] `instant = false` nas páginas dinâmicas.

## Referências da API

- `GET /stats?from=YYYY-MM-DD&to=YYYY-MM-DD`
- Sessão via better-auth.

## Validação

```bash
pnpm build
pnpm lint
```
