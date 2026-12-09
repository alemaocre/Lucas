# Resultados técnicos

Ambiente Windows, Node.js 24.18.0, pnpm 10.30.0, Vitest 4.1.12 e PostgreSQL local na porta 5433.

| Execução | Aprovados | Reprovados | Duração reportada pelo Vitest |
| --- | ---: | ---: | ---: |
| `pnpm test` | 66 | 0 | 5,01 s |
| `pnpm test:coverage` | 66 | 0 | 5,47 s |

Tempo total reportado pelo Vitest, incluindo importação e preparação das suítes. A aprovação final foi de 100%.

## Cobertura V8

| Módulo | Statements | Branches | Functions | Lines |
| --- | ---: | ---: | ---: | ---: |
| **Total** | 94,60% | 93,42% | 98,52% | 94,44% |
| src/app.ts | 93,75% | 75,00% | 100,00% | 93,33% |
| src/index.ts | 0,00% | 100,00% | 100,00% | 0,00% |
| src/errors/index.ts | 66,66% | 66,66% | 66,66% | 66,66% |
| src/lib/auth.ts | 100,00% | 100,00% | 100,00% | 100,00% |
| src/lib/db.ts | 100,00% | 100,00% | 100,00% | 100,00% |
| src/lib/env.ts | 100,00% | 100,00% | 100,00% | 100,00% |
| src/lib/test-database.ts | 100,00% | 100,00% | 100,00% | 100,00% |
| src/routes/ai.ts | 100,00% | 100,00% | 100,00% | 100,00% |
| src/routes/home.ts | 81,81% | 100,00% | 100,00% | 81,81% |
| src/routes/me.ts | 100,00% | 100,00% | 100,00% | 100,00% |
| src/routes/stats.ts | 81,81% | 100,00% | 100,00% | 81,81% |
| src/routes/workout-plan.ts | 95,16% | 93,75% | 100,00% | 95,16% |
| src/schemas/index.ts | 100,00% | 100,00% | 100,00% | 100,00% |
| src/usecases/CreateWorkoutPlan.ts | 92,30% | 75,00% | 100,00% | 92,30% |
| src/usecases/GetHomeData.ts | 100,00% | 100,00% | 100,00% | 100,00% |
| src/usecases/GetStats.ts | 100,00% | 100,00% | 100,00% | 100,00% |
| src/usecases/GetUserTrainData.ts | 85,71% | 87,50% | 100,00% | 85,71% |
| src/usecases/GetWorkoutDay.ts | 100,00% | 83,33% | 100,00% | 100,00% |
| src/usecases/GetWorkoutPlan.ts | 100,00% | 100,00% | 100,00% | 100,00% |
| src/usecases/ListWorkoutPlans.ts | 100,00% | 100,00% | 100,00% | 100,00% |
| src/usecases/StartWorkoutSession.ts | 100,00% | 87,50% | 100,00% | 100,00% |
| src/usecases/UpdateWorkoutSession.ts | 100,00% | 90,00% | 100,00% | 100,00% |
| src/usecases/UpsertUserTrainData.ts | 80,00% | 90,00% | 100,00% | 80,00% |

O denominador inclui todo o código de aplicação em src. As exclusões configuradas são o Prisma Client gerado e arquivos de teste.

- `src/lib/auth.ts` passou de 50% para 100% de branches com tabela de decisão e valores sintéticos. O logout também foi exercitado com o Better Auth e o PostgreSQL de teste.
- `src/app.ts`, `src/lib/db.ts`, `src/routes/me.ts` e `CreateWorkoutPlan.ts` atingiram as metas individuais com testes de logout, isolamento do adaptador, respostas de erro do perfil e primeiro plano ativo.
- `src/index.ts` tem 0% de statements. O ponto de entrada de produção fica responsável por ler o ambiente e abrir a porta. O Fastify foi exercitado via inject, com build e configuração de inicialização verificados separadamente.
- `src/errors/index.ts` tem 66,66% nas quatro métricas. `WorkoutPlanNotActiveError` não tem chamada no fluxo atual, portanto ficou sem cobertura de execução. O V8 apresenta 100% em categorias com zero ocorrências instrumentadas, como branches e functions em index.ts.

## Evidências e limites

- [Vitest](evidencias/vitest.txt), [Vitest com cobertura](evidencias/cobertura.txt), [JSON do V8](evidencias/coverage-summary.json) e [build e tipagem](evidencias/build.txt).
- O relatório HTML navegável está em `coverage/index.html`. Os relatos das falhas anteriores estão em [defeitos.md](defeitos.md).
- A cobertura da IA mede o backend HTTP e o encaminhamento de ferramentas diante de respostas simuladas. Qualidade textual do modelo, permissões OAuth, interface e acessibilidade dependem dos testes manuais.
