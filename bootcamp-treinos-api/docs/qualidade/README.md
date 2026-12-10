# Verificação técnica do FIT.AI

- [Matriz de testes](matriz.md)
- [Análise de caixa-branca e McCabe](mccabe.md)
- [Defeitos investigados](defeitos.md)
- [Roteiro manual de interface, acessibilidade e E2E](roteiro-manual.md)
- [Regra de negócio da conclusão](regra-de-conclusao.md)
- [Execução local com o banco original](execucao-local.md)
- [Resultados técnicos](resultados.md)
- [Conferência da entrega acadêmica e índice das capturas](conferencia-entrega.md)

- [Configuração em outro computador](guia-outro-computador.md)

## Como repetir

- Execute `pnpm test --project unit` para rodar os testes sem PostgreSQL.
- Execute `pnpm test` para rodar as duas suítes e `pnpm test:coverage` para gerar a cobertura.
- Execute `pnpm build` para compilar a aplicação. O build compila `src/`. Os arquivos Vitest foram checados separadamente com TypeScript estrito.
- Abra `coverage/index.html` para explorar as linhas e branches. `coverage/coverage-summary.json` tem os totais por arquivo.

Os testes com PostgreSQL carregam explicitamente o `.env.test` local, validam o destino antes dos imports da aplicação e consultam `current_database()` antes das fixtures. O Better Auth real verifica cookies de teste, os dados são removidos por identificador e o Fastify é acessado via `inject`, sem porta de escuta. O Coach IA simula o SDK e os dois provedores. O HTML completo fica na pasta ignorada `coverage/`; os resultados textuais e o JSON agregado ficam em `evidencias/`.
