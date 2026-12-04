# 06 - Treinos

## Objetivo

Listar o plano, abrir o dia, iniciar e concluir sessões.

## Checklist

- [x] `/workout-plans/[id]` listando dias ordenados, destaque de "hoje", descanso e duração.
- [x] `/workout-plans/[id]/days/[dayId]` com capa, metadados e exercícios.
- [x] `ExerciseCard` com séries, repetições e descanso.
- [x] `StartWorkoutButton`/`CompleteWorkoutButton` com Server Actions.
- [x] `revalidatePath` após iniciar/concluir.
- [x] `instant = false` nas páginas dinâmicas (Cache Components).

## Referências da API

- `GET /workout-plans`
- `GET /workout-plans/{planId}`
- `GET /workout-plans/{planId}/days/{dayId}`
- `POST /workout-plans/{planId}/days/{dayId}/sessions`
- `PATCH /workout-plans/{planId}/days/{dayId}/sessions/{sessionId}`

## Validação

```bash
pnpm build
```
