# Regra de negócio da sessão de treino

## Primeira conclusão definitiva

Na sessão autorizada, o primeiro `PATCH` bem-sucedido que grava `completedAt` fixa o horário de conclusão. Um novo `PATCH` com uma data válida retorna HTTP 200 com o ID, o início e o horário de conclusão já persistidos. Em requisições simultâneas, a primeira gravação efetivada determina a data preservada, independentemente da ordem dos horários informados.

Um `PATCH` sem `completedAt` consulta a sessão sem mudar suas datas. Um timestamp inválido continua retornando 400, uma chamada sem sessão autenticada retorna 401 e uma sessão fora do escopo do usuário retorna 404.

A atualização condiciona a escrita a `completedAt IS NULL` e aos identificadores do usuário, plano, dia e sessão. Se nenhuma linha for modificada, o caso de uso lê a sessão dentro desse mesmo escopo para devolver a conclusão existente ou informar que ela está ausente. A condição fica no banco para que dois pedidos concorrentes não possam gravar a conclusão.
