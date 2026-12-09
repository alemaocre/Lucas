# Evidências de investigação de defeitos

Os três cenários abaixo foram executados antes de qualquer correção de regras. A saída bruta está em [reproducao-controlada.txt](evidencias/reproducao-controlada.txt). A [primeira execução](evidencias/antes-das-correcoes.txt) também registra duas falhas e mostra que oito requisições iniciadas em paralelo nem sempre expunham a corrida. O [trecho de investigação](evidencias/casos-investigados-antes.txt) guarda a sincronização usada na reprodução.

| ID | Reproduzir | Observado antes | Esperado | Situação |
| --- | --- | --- | --- | --- |
| DEF-01 | Sessão válida e GET /stats?from=2026-12-08&to=2026-12-07 | HTTP 200 | HTTP 400, pois a data final antecede a inicial | Corrigido no StatsQuerySchema. O intervalo inclusivo válido continua coberto. |
| DEF-02 | PATCH em sessão com completedAt 15:10Z, enviando 15:20Z | O PostgreSQL passou a armazenar 15:20Z | HTTP 200 com 15:10Z preservado | Corrigido com atualização atômica condicionada à primeira conclusão. |
| DEF-03 | Dois POST para o mesmo dia; pausar a primeira criação após a consulta e liberar após o segundo POST | Dois HTTP 201 | Um HTTP 201, um HTTP 409 e uma sessão aberta | Corrigido com bloqueio por dia dentro de transação Read Committed. |

DEF-01 compara datas ISO canônicas no schema da query. DEF-03 bloqueia a linha do dia autorizado antes de procurar uma sessão aberta. A regressão final usa duas conexões da API bloqueadas no PostgreSQL, libera a transação que detém o bloqueio e confere tanto os status quanto a quantidade persistida. Nenhuma migração foi aplicada. O bloqueio cobre aberturas feitas pelo caso de uso; escritores externos que inserirem diretamente na tabela precisam manter a mesma regra de concorrência.

DEF-02 segue a [regra de negócio de conclusão](regra-de-conclusao.md). As regressões verificam reenvio sequencial, duas conclusões concorrentes e negação de escrita por outro usuário.
