# TypeScript

## Regras

- Escreva código limpo e conciso, seguindo SOLID e clean code.
- Use nomes descritivos (`isLoading`, `hasError`) e kebab-case em pastas/arquivos.
- DRY: evite duplicidade com funções e componentes reutilizáveis.
- SEMPRE rode `pnpm dev` para verificar se as mudanças são funcionais.
- SEMPRE use `dayjs` para datas.
- `strict` sempre habilitado; não use `any` (prefira `unknown` e narrowing).
- Use `type` para contratos e uniões, `interface` para props de componentes quando fizer sentido.
- Prefira `const` e funções puras; evite mutação de parâmetros.
- Sempre trate respostas da API pelo discriminante `status` antes de acessar `data`.
- Use os tipos gerados pelo Orval (`GetHomeData200`, `GetWorkoutDay200`, etc.) em vez de duplicar tipos.
- Não use `as` para forçar tipos quando um narrowing resolve; `as` é aceitável apenas no mutator da API.
- Imports absolutos via alias `@/`.
- Não adicione comentários óbvios; o código deve se autoexplicar.

## Formatação

- Prettier com aspas duplas e vírgula final (padrão do projeto).
- Uma exportação por arquivo de página; componentes auxiliares em `_components/`.
