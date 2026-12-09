# Análise de caixa-branca e McCabe

Para cada função, a análise parte de um caminho linear e soma um para cada decisão. Em um grafo conectado com saída unificada, o mesmo cálculo pode ser expresso por V(G) = E − N + 2, onde E é o número de arestas e N o número de nós. A contagem abaixo inclui decisões explícitas de controle, ternários, curto-circuito em condições e caminhos de catch. Encadeamento opcional e coalescência nula são verificáveis em cobertura de branches, mas ficam fora desta convenção de contagem. Cada callback tem grafo próprio.

| Função | Decisões contadas | V(G) | Caminhos exercitados |
| --- | --- | ---: | --- |
| GetHomeData.calculateStreak | Ausência de conclusão na data e condição do while | 3 | Começar hoje, começar ontem; laço com zero, uma ou várias iterações. |
| GetHomeData.execute | Ternário para plano ativo; ternário para treino do dia com curto-circuito em && | 4 | Sem plano, plano sem treino correspondente e plano com treino correspondente. |
| GetHomeData.execute, callback de sessions.forEach | Presença de startedAt e de completedAt | 3 | Registro sem datas, registro iniciado e registro concluído. |
| GetStats.calculateStreak | Ausência de conclusão na data e condição do while | 3 | Caminhos com histórico vazio ou com conclusões consecutivas. |
| GetStats.execute | While do calendário, curto-circuito de || e ternário da taxa | 4 | Calendário com um ou vários dias; taxa zero e taxa com sessões iniciadas. |
| GetStats.isWithinRange | Dois `||` e um `&&` | 4 | Antes, no limite inferior, dentro, no limite superior e depois. |
| StartWorkoutSession.execute, callback da transação | Treino autorizado existente e sessão em andamento existente | 3 | 404, 409 e 201. Sob concorrência, a segunda transação espera e reavalia a condição. |
| UpdateWorkoutSession.execute | Ternário para tentativa de conclusão e existência da sessão | 3 | Primeira conclusão, reenvio preservando a data, sessão alheia e corpo sem data. O predicado de escrita também foi exercitado sob concorrência. |
| aiRoutes, handler POST | Sessão ausente; ternário da mensagem inicial e seu &&; ternário do provedor; corpo do stream ausente; catch | 7 | 401, mensagem inicial e histórico, seleção dos dois mocks, resposta com e sem stream e 500 simulado. |
| aiRoutes, ferramenta getUserTrainData | Catch da consulta | 2 | Retorno normal e resposta alternativa em caso de erro. |

O fluxo de StartWorkoutSession vai da busca e bloqueio do dia para uma saída 404, ou para a consulta de sessão em andamento. Essa consulta leva à saída 409 ou à criação que retorna 201. A concorrência testa o caminho que o grafo sequencial não descreve sozinho. O PostgreSQL bloqueia o mesmo dia até a primeira transação terminar e a próxima consulta observa a sessão criada sob Read Committed.

A cobertura do V8 é uma medição de execução e usa sua própria instrumentação. Seu percentual de branches não é uma contagem de complexidade ciclomática.
