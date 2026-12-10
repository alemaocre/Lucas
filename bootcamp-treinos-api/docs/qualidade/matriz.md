# Matriz de testes do FIT.AI

Os IDs identificam cenários do trabalho técnico. Uma linha pode ter vários exemplos parametrizados ou várias verificações na mesma execução. O total oficial de testes vem do Vitest.

| IDs | Arquivo | Nível | Técnica | Entrada e resultado esperado |
| --- | --- | --- | --- | --- |
| BD01–BD11 | test/unit/test-database.test.ts | Unitário | Particionamento de equivalência | Aceitar a URL local de teste. Bloquear URL ausente, vazia, malformada, do banco original, com nome similar, outra porta, outro host, parâmetros, fragmento ou protocolo inválido. |
| HM01–HM06 | test/unit/home.test.ts | Unitário | Equivalência e valores-limite | Semana vazia de segunda a domingo. Sequências até hoje, até ontem, com lacuna ou encerradas antes de ontem. Sessão incompleta e plano sem treino do dia. |
| ST01–ST02 | test/unit/stats.test.ts | Unitário | Equivalência e valores-limite | Intervalo de um dia e taxa zero sem início; agregação de sessões em aberto, concluídas e registros legados, com relógio fixo e duração não negativa. |
| AU01–AU04 | test/integration/api.test.ts | Integração | Equivalência | Cookie ausente, válido e vencido; consulta da sessão real via /api/auth/get-session. |
| HM07–HM08 | test/integration/api.test.ts | Integração | Equivalência | Data impossível retorna 400; plano e consistência são limitados ao usuário da sessão. |
| ST03–ST04 | test/integration/api.test.ts | Integração | Valores-limite | Dias imediatamente antes e depois são excluídos; primeiro e último dias entram. Ordem invertida retorna 400. |
| UT01–UT05 | test/unit/workout-session.test.ts | Unitário | Tabela de decisão | Dia ausente, sessão aberta, data ISO do início, sessão ausente e atualização vazia. |
| TR01–TR03 | test/integration/api.test.ts | Integração | Máquina de estados e equivalência | Iniciar, rejeitar duplicata, rejeitar timestamp inválido, concluir e reiniciar; bloquear acesso de outro usuário; concorrência permite uma abertura e um conflito. |
| PL01 | test/integration/api.test.ts | Integração | Transição de estado | Criar plano substitui o ativo do mesmo usuário; lista e detalhe refletem o estado, exercícios vêm ordenados e o visitante recebe 404. |
| PF01 | test/integration/api.test.ts | Integração | Equivalência | Perfil inicialmente vazio retorna 404; atualizações parciais preservam campos anteriores. |
| AU05–AU13 | test/integration/api.test.ts | Integração | Tabela de decisão | Nove operações protegidas de perfil, estatísticas, planos e treinos retornam 401 sem sessão. |
| API01 | test/integration/api.test.ts | Integração | Contrato | OpenAPI responde em /swagger.json e inclui a operação getStats. |
| IA01–IA07 | test/integration/coach.test.ts | Integração HTTP com mocks | Tabela de decisão e equivalência | Sessão ausente, corpo inválido, mensagem inicial, histórico, resposta sem corpo, falha do SDK e vínculo das ferramentas ao usuário. Dois provedores simulados. |
| AU14–AU17 | test/unit/auth.test.ts | Unitário | Tabela de decisão | Ausência das duas credenciais, apenas ID, apenas segredo e ambas presentes. O Google só é configurado quando ambas existem. |
| BD12–BD13 | test/unit/db.test.ts | Unitário | Tabela de decisão | Configuração normal chega ao adaptador simulado; Vitest bloqueia o nome do banco original mesmo com NODE_ENV de desenvolvimento. |
| TR04–TR06 | test/integration/api.test.ts | Integração | Máquina de estados e concorrência | Conclusão seguida de reenvio, duas conclusões simultâneas e tentativa de escrita em sessão alheia. |
| PL02 | test/integration/api.test.ts | Integração | Estado inicial e contrato | A rota raiz responde e o primeiro plano fica ativo. |
| AU18 | test/integration/api.test.ts | Integração | Transição de estado | Logout no Better Auth aposenta o cookie e bloqueia novo acesso. |
| PF02 | test/integration/api.test.ts | Integração com falha injetada | Equivalência | Indisponibilidade retorna 500 e usuário ausente durante a atualização retorna 404. |

## Decisões no Coach IA

| Corpo válido | Sessão válida | Chave Google simulada | Condição adicional | Saída |
| --- | --- | --- | --- | --- |
| Não | — | — | — | 400 e nenhuma chamada ao SDK |
| Sim | Não | — | — | 401 e nenhuma chamada ao SDK |
| Sim | Sim | Não | Histórico vazio com mensagem inicial | Mock OpenAI recebe a mensagem inicial e o stream chega ao cliente |
| Sim | Sim | Sim | Histórico existente | Mock Google recebe o histórico |
| Sim | Sim | — | SDK devolve resposta sem corpo | Status e corpo correspondem à resposta simulada |
| Sim | Sim | — | SDK lança exceção | 500 com INTERNAL_SERVER_ERROR |

## Estados cobertos para uma sessão

| Estado anterior | Evento | Saída esperada |
| --- | --- | --- |
| Sem sessão em andamento | POST autorizado | 201 e sessão persistida |
| Em andamento | Novo POST | 409 |
| Em andamento | PATCH com data inválida | 400 |
| Em andamento | PATCH com data válida | 200 e conclusão persistida |
| Concluída | Novo POST | 201 e ID diferente |
| Treino de outro usuário | POST | 404 |
| Sem sessão em andamento | Dois POST simultâneos | Um 201, um 409 e uma única sessão em andamento |
| Concluída | PATCH com outra data válida | 200 com o horário original |
| Em andamento | Dois PATCH de conclusão simultâneos | Dois HTTP 200 com a mesma data persistida |

## Rastreabilidade dos testes manuais

Os passos e resultados esperados estão no [roteiro manual](roteiro-manual.md). Os resultados observados e os nomes previstos das capturas estão na [consolidação](resultados.md#consolidação-dos-testes-manuais). As correspondências abaixo indicam cenários automatizados relacionados. Os resultados manuais seguem o registro da execução observada.

| Caso manual | Cenários automatizados relacionados | Observações de rastreabilidade |
| --- | --- | --- |
| MAN-01 — Login | AU01–AU04, AU14–AU17 | A integração real com Google foi exercitada na execução manual. |
| MAN-02 — Treino | HM01–HM06, ST01–ST04, TR01–TR06 | A confirmação de sessão única foi observada no banco. O HTTP da segunda tentativa manual ficou sem registro. |
| MAN-03 — Coach | IA01–IA07 | A resposta progressiva real foi observada. O caminho de falha foi exercitado na suíte com mocks e ficou pendente na interface. [Achados manuais](defeitos.md#achados-dos-testes-manuais) |
| MAN-04 — Teclado e foco | — | A execução manual registrou o comportamento de `Esc` e o destino do foco ao fechar o Coach. [Achados manuais](defeitos.md#achados-dos-testes-manuais) |
| MAN-05 — Leitor de tela | — | Não executado. |
| MAN-06 — Contraste, área de toque e responsividade | — | Medições, cálculos, falhas e limitações estão no [resultado do MAN-06](resultados.md#man-06--contraste-no-tema-claro). |

## E2E automatizado

| ID | Fluxo e entrada | Esperado | Resultado observado e evidência |
| --- | --- | --- | --- |
| E2E-01 | Abrir a home sem sessão. Entrar com sessão sintética e plano do dia. Iniciar, recarregar, concluir, recarregar e abrir o histórico no Edge via Playwright. | Acesso anônimo redirecionado ao login. Treino em andamento após recarga, selo de conclusão persistido e histórico acessível, com uma única sessão concluída no banco. | Aprovado. [Execução e capturas da EV-05](conferencia-entrega.md#ev-05--e2e-automatizado-em-navegador). |
