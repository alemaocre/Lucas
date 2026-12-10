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

### Conferência das metas por módulo

O recorte inclui as rotas e os casos de uso dos módulos relacionados na matriz. As metas do guia são C0 ≥ 80% em instruções e C1 ≥ 75% em ramos. Os valores abaixo vêm do JSON V8 arquivado.

| Módulo | C0/C1 nos arquivos avaliados | Resultado |
| --- | --- | --- |
| Autenticação | `lib/auth.ts` 100%/100% | Atende |
| Home e consistência | `routes/home.ts` 81,81%/100%, `GetHomeData.ts` 100%/100% | Atende |
| Planos e sessões | `routes/workout-plan.ts` 95,16%/93,75%, `CreateWorkoutPlan.ts` 92,30%/75%, `GetWorkoutDay.ts` 100%/83,33%, `GetWorkoutPlan.ts` 100%/100%, `ListWorkoutPlans.ts` 100%/100% (0 ramos instrumentados), `StartWorkoutSession.ts` 100%/87,50%, `UpdateWorkoutSession.ts` 100%/90% | Atende. A criação está no limite de C1. |
| Estatísticas | `routes/stats.ts` 81,81%/100%, `GetStats.ts` 100%/100% | Atende |
| Perfil | `routes/me.ts` 100%/100%, `GetUserTrainData.ts` 85,71%/87,50%, `UpsertUserTrainData.ts` 80%/90% | Atende. A atualização está no limite de C0. |
| Coach IA | `routes/ai.ts` 100%/100% | Atende para a integração com provedores simulados. |

O agregado inclui o ponto de entrada `src/index.ts` (C0 de 0% e nenhum ramo instrumentado) e `src/errors/index.ts` (C0/C1 de 66,66%). Ambos ficam fora do recorte funcional acima e continuam visíveis no relatório global. [JSON de cobertura](evidencias/coverage-summary.json)

- `src/lib/auth.ts` passou de 50% para 100% de branches com tabela de decisão e valores sintéticos. O logout também foi exercitado com o Better Auth e o PostgreSQL de teste.
- `src/app.ts`, `src/lib/db.ts`, `src/routes/me.ts` e `CreateWorkoutPlan.ts` atingiram as metas individuais com testes de logout, isolamento do adaptador, respostas de erro do perfil e primeiro plano ativo.
- `src/index.ts` tem 0% de statements. O ponto de entrada de produção fica responsável por ler o ambiente e abrir a porta. O Fastify foi exercitado via inject, com build e configuração de inicialização verificados separadamente.
- `src/errors/index.ts` tem 66,66% nas quatro métricas. `WorkoutPlanNotActiveError` não tem chamada no fluxo atual, portanto ficou sem cobertura de execução. O V8 apresenta 100% em categorias com zero ocorrências instrumentadas, como branches e functions em index.ts.

## Evidências e limites

- [Vitest](evidencias/vitest.txt), [Vitest com cobertura](evidencias/cobertura.txt), [JSON do V8](evidencias/coverage-summary.json) e [build e tipagem](evidencias/build.txt).
- O relatório HTML navegável está em `coverage/index.html`. Os relatos das falhas anteriores estão em [defeitos.md](defeitos.md).
- A cobertura da IA mede o backend HTTP e o encaminhamento de ferramentas diante de respostas simuladas. Qualidade textual do modelo, permissões OAuth, interface e acessibilidade dependem dos testes manuais.

## Consolidação dos testes manuais

Os resultados foram observados no Firefox na instância de demonstração, com a API conectada ao banco `bootcamp_treinos_test`. A tabela distingue o que foi confirmado durante a execução do que ficou pendente. Os nomes registram o planejamento inicial. Os vínculos para as capturas selecionadas para publicação estão no [índice de evidências](conferencia-entrega.md#evidências-manuais-conferidas).

| Caso | Resultado | Observação e evidência |
| --- | --- | --- |
| MAN-01 — Login com Google | Aprovado | O usuário confirmou o retorno à tela de login, a nova tentativa e o acesso autenticado com a conta de teste. Capturas previstas: `MAN-01_02_retorno-apos-cancelamento.png` e `MAN-01_03_acesso-autenticado.png`. |
| MAN-02 — Treino de ponta a ponta | Fluxo principal aprovado | A aba duplicada mostrou o estado **Concluído** após recarregar. A conclusão apareceu na página inicial e no histórico. O banco confirmou uma sessão concluída e nenhuma aberta. Início em 09/12/2026 às 20:12:49 e conclusão às 20:14:24, no horário de Brasília. A segunda aba não exibiu erro e o status HTTP da segunda tentativa não foi registrado. Capturas previstas: `MAN-02_05_treino-concluido.png`, `MAN-02_06_consistencia-final.png` e `MAN-02_07_estatisticas-finais.png`. |
| MAN-03 — Coach IA | Resposta progressiva confirmada, com ressalva de conteúdo | O Coach pediu informações sobre exercícios e objetivo e ofereceu um novo plano de sete dias. A pergunta sobre o descanso entre séries do treino atual ficou sem resposta direta. A falha simulada ficou pendente na execução manual e foi exercitada com mocks na suíte automatizada. Evidência prevista: `MAN-03_02_resposta-progressiva.mp4` ou `MAN-03_02_resposta-final.png`. |
| MAN-04 — Teclado e foco | Concluído com ressalvas | O foco ficou visível e os controles principais responderam no login, na página inicial e na tela de treino. O Coach abriu com **Espaço** e fechou pelo controle acionável por teclado. **Esc** manteve o chat aberto. Após fechar, o usuário observou o foco na área da conta no Firefox, fora do botão que abriu o Coach. Captura prevista: `MAN-04_05_foco-apos-fechar.png`. |
| MAN-05 — Leitor de tela | Não executado | Dispensado porque o teste com leitor de tela não é uma exigência específica do modelo de entrega do professor. |
| MAN-06 — Contraste, área de toque e responsividade | Concluído com ressalvas | O contraste dos ícones não selecionados ficou abaixo do limite. Os três alvos passaram pelo mínimo de área de toque da WCAG. O selo **Concluído** ficou cortado em 320 × 480 px. A verificação a 200% de zoom passou. As medidas e as capturas previstas estão detalhadas abaixo. |

### Usabilidade e heurísticas de Nielsen

| Heurística | Evidência observada | Avaliação |
| --- | --- | --- |
| Visibilidade do estado do sistema | MAN-02 mostrou a conclusão no treino, na consistência e no histórico. MAN-03 mostrou a resposta progressiva. MAN-06 encontrou o selo cortado em 320 × 480 px e legível a 200% de zoom. | O estado foi comunicado no fluxo principal. O corte reduz a visibilidade da conclusão na largura testada. |
| Controle e liberdade do usuário | MAN-01 permitiu voltar e tentar o login novamente. No MAN-04, o Coach abriu com Espaço e fechou pelo controle via teclado. Esc manteve o chat aberto e o foco saiu do fluxo da página após fechar. | O fluxo de login permite recuperação. O fechamento do Coach por teclado tem ressalvas. |
| Prevenção de erros | MAN-02 confirmou uma só sessão persistida e nenhuma em aberto após concluir. A regressão TR03 demonstra a rejeição concorrente na API. | A persistência evitou a duplicata. O HTTP da segunda tentativa manual ficou sem registro. |
| Correspondência entre o sistema e o mundo real | MAN-03 perguntou pelo tempo de descanso do treino atual. A resposta pediu exercícios e objetivo e ofereceu um novo plano. | A resposta ficou desalinhada com a tarefa imediata observada. |

[Nielsen Norman Group, heurísticas de usabilidade](https://www.nngroup.com/articles/ten-usability-heuristics/)

## MAN-06 — Contraste no tema claro

Análise baseada nos estilos do FIT.AI no commit `8725aed`. O painel de acessibilidade do Firefox exibiu “Nenhuma verificação neste node” nos elementos consultados. As razões abaixo foram calculadas a partir do CSS, com conversão de OKLCH para sRGB, composição das transparências e cálculo de luminância relativa. As cores em hexadecimal são aproximadas. Os cenários dependentes de fotos ainda carecem de amostragem do fundo renderizado.

| Elemento | Cores e contraste | Limite AA | Resultado |
| --- | --- | --- | --- |
| Texto de **Bora!** | `#EFF6FF` sobre azul opaco `#155DFC`, **4,82:1** | 4,5:1 | Atende no estado normal. Ao passar o mouse, o fundo azul fica a 90% e o resultado passa a depender da foto. |
| Ícones dos links disponíveis não selecionados | `#737373` a 60% sobre `#FFFFFF` resulta em aproximadamente `#ABABAB`, **2,29:1** | 3:1 | Abaixo do mínimo. Os ícones identificam links acionáveis. |
| Ícone da seção selecionada | `#0A0A0A` sobre `#FFFFFF`, **19,79:1** | 3:1 | Atende. |
| Ícone do Coach | `#EFF6FF` sobre `#155DFC`, **4,82:1** | 3:1 | Atende. |
| Texto “Bora treinar hoje?” | Branco a 70% sobre a foto com gradiente preto. Cenários calculados de **5,51:1** com fundo composto `#474747` e **4,07:1** com fundo composto `#606060`. | 4,5:1 | Inconclusivo. O recorte da foto, o gradiente e a posição das letras afetam a razão. |
| Selo “Concluído” | Texto `#FFFFFF` sobre selo branco a 15%, com capa, gradiente e desfoque ao fundo. Cenários calculados de **4,66:1** com fundo final `#747474` e **4,12:1** com fundo final `#7D7D7D`. | 4,5:1 | Inconclusivo. A cor final precisa ser amostrada na área das letras, com o selo e o desfoque aplicados. |

As capturas priorizadas estão no [índice de evidências](conferencia-entrega.md#evidências-manuais-conferidas). [WCAG 2.2, contraste de texto](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) · [WCAG 2.2, contraste não textual](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)

### Área de toque

As medidas foram obtidas no Firefox, em uma janela de visualização simulada de 320 × 480 px com DPR 1, e registradas em pixels CSS. A WCAG 2.2, critério 2.5.8 (nível AA), estabelece o mínimo de 24 × 24 pixels CSS, com exceções previstas no critério. O exemplo acadêmico do guia do professor, seção 5, caso CT-20, usa 48 × 48 dp (pixels independentes de densidade). O corte de 48 foi aplicado como referência acadêmica na comparação numérica, sem converter a medição do navegador para dp. DPR 1 indica a escala usada na simulação e não estabelece equivalência geral entre pixels CSS e dp. [WCAG 2.2, tamanho mínimo do alvo](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)

| Controle | Medida (px CSS) | WCAG 2.2 (24 × 24 px CSS) | Referência acadêmica CT-20 (48 × 48 dp) | Print previsto |
| --- | ---: | --- | --- | --- |
| **Bora!** | 66,68 × 32 | Atende | Abaixo na altura | `MAN-06_02a_area-bora.png` |
| **Abrir Coach** | 64 × 64 | Atende | Atende na comparação numérica | `MAN-06_02b_area-abrir-coach.png` |
| **Fechar Coach** | 36 × 36 | Atende | Abaixo na largura e na altura | `MAN-06_02c_area-fechar-coach.png` |

As três capturas foram localizadas e vinculadas no [índice de evidências](conferencia-entrega.md#evidências-manuais-conferidas).

### Responsividade e zoom

| Condição no Firefox | Resultado observado | Avaliação | Evidência prevista |
| --- | --- | --- | --- |
| Modo responsivo, 320 × 480 px, DPR 1 | Na tela de treino com uma sessão concluída, o texto do selo **Concluído** apareceu cortado. | Falha de legibilidade na tela de treino. | `MAN-06_selo-concluido-cortado.png` |
| Zoom de 200%, fora do modo responsivo | O usuário confirmou que a interface permaneceu legível e que os controles principais continuaram acessíveis na verificação. | Atende no cenário verificado. | `MAN-06_05_zoom-200.png` |

Resultado do MAN-06 com ressalvas. Em contraste, os ícones não selecionados ficaram abaixo de 3:1 e a avaliação dos textos sobre imagens permaneceu inconclusiva. Os três alvos avaliados atenderam ao mínimo da WCAG. Dois ficaram abaixo da referência acadêmica CT-20. O corte do selo foi observado na largura simulada de 320 px.
