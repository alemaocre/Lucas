# Conferência da entrega acadêmica do FIT.AI

O [relatório final](../../../relatorio-final-fitai.md) segue o template de entrega e o guia do estudante. Os materiais originais do professor e as capturas brutas foram preservados no ambiente local. Este índice reúne as evidências selecionadas para publicação.

## Requisitos e pendências

| Requisito | Situação e ação |
| --- | --- |
| Template, seções 1–4 | Escopo atendido por autenticação, home, sessões e módulos adicionais. Metadados, identificação, período e ambientes registrados no relatório. |
| Seções 5–6 e rubrica | A [matriz](matriz.md) contém equivalência, valor limite, tabela de decisão e estados. Há cenários de unidade, integração e UI, além dos testes não funcionais. O relatório seleciona 26 registros com RF, técnica, entradas, resultado, artefato e evidência. A distribuição informa o denominador do Vitest e as heurísticas de Nielsen são vinculadas às observações. |
| Caixa-branca e metas por módulo | O [CFG de StartWorkoutSession](mccabe.md#cfg-do-callback-transacional-de-startworkoutsessionexecute) demonstra V(G) = 3 pelas três fórmulas. Os módulos funcionais atendem às metas no [recorte de cobertura](resultados.md#conferência-das-metas-por-módulo). O agregado inclui o ponto de entrada e os erros, cujos resultados abaixo da meta estão documentados separadamente. |
| Seção 7 | O relatório inclui trechos reais de unidade e integração, mocks do provedor do Coach e um cenário Gherkin derivado do fluxo E2E executado. A execução do Gherkin é evidência opcional EV-04. |
| Seção 8 | Há três [defeitos reais corrigidos](defeitos.md) com reprodução e regressões: intervalo invertido, conclusão sobrescrita e abertura concorrente. O relatório inclui os vínculos BUG → CT → regressão → artefato, classificação e ficha detalhada do BUG-03. O par antes/depois do DEF-01 está disponível na EV-03. |
| Seções 9–10 | A [suíte](evidencias/vitest.txt) e a [cobertura](evidencias/cobertura.txt) registram 66/66 aprovações automatizadas e duração inferior a 10 s. O relatório inclui C0/C1 por módulo e parecer com ressalvas. O DRE permanece indisponível porque falta uma janela pós-entrega com dados confirmados. |
| EV-01 · obrigatória | Conferida. O [terminal](../../../evidencias/EV-01-Testes-e-Cobertura.jpeg) mostra 66/66 em 8 arquivos e 5,64 s nessa execução. O [relatório HTML](../../../evidencias/EV-01B-Relatorio-Cobertura.jpeg) confirma 94,60% de instruções, 93,42% de ramos, 98,52% de funções e 94,44% de linhas. Os tempos dos logs arquivados correspondem a outras execuções. |
| EV-02 · obrigatória | Sequência organizada em seis cópias. A saudação na home recebeu uma máscara opaca e as barras do navegador foram recortadas quando aplicável. Os arquivos originais foram preservados. |
| EV-03 · obrigatória | DEF-01, regressão ST03–ST04. [Antes](evidencias/entrega/EV-03_01_DEF-01_antes.txt), trecho da reprodução histórica com HTTP 200 indevido. [Depois](evidencias/entrega/EV-03_02_DEF-01_depois-publico.txt), execução direcionada da mesma regressão, com a asserção HTTP 400 aprovada e 35 casos fora do filtro. A versão pública do log oculta o caminho local. A [comparação visual](evidencias/entrega/EV-03_DEF-01_comparacao.png) reproduz excertos dos dois logs. |
| EV-05 · bônus no template e requisito do nível avançado no guia | E2E-01 aprovado no Edge com Playwright. Evidências e condições de execução estão na [seção EV-05](#ev-05--e2e-automatizado-em-navegador). Os mocks do Coach permanecem documentados na matriz. |
| Seções 11–14 | Apêndice, parecer, checklist, lições aprendidas e autoavaliação preenchidos. A reflexão registra o uso de IA como apoio. |

## EV-02 — Sequência para o relatório

1. [Tela de login](evidencias/entrega/EV-02_01_login.png)
2. [Home e consistência inicial](evidencias/entrega/EV-02_02_home.png)
3. [Treino antes de iniciar](evidencias/entrega/EV-02_03_antes-do-inicio.png)
4. [Sessão em andamento após recarga](evidencias/entrega/EV-02_04_sessao-em-andamento.png)
5. [Treino concluído](evidencias/entrega/EV-02_05_concluido.png)
6. [Histórico após a conclusão](evidencias/entrega/EV-02_06_historico.png)

## EV-05 — E2E automatizado em navegador

O [E2E-01](../../test/e2e/treino.browser.test.mjs) usou Playwright Core 1.58.2 no Microsoft Edge, viewport de 390 × 844 px. Validou redirecionamento para login sem sessão, início de treino na interface, persistência após recarga, conclusão, uma única sessão concluída no banco e acesso ao histórico. A sessão autenticada foi criada com massa sintética. O OAuth real e os provedores de IA ficaram fora do cenário.

A API E2E escutou apenas em loopback na porta 18080 e validou o banco `bootcamp_treinos_test` antes de criar os dados. O servidor Next.js local apontou temporariamente para ela. A configuração de demonstração foi restaurada ao final. A consulta posterior retornou zero dias sintéticos chamados `Treino E2E`. O cenário não carregou credenciais externas e o navegador aceitou apenas os endereços locais da aplicação.

Na primeira tentativa, a compilação da cópia isolada do Next.js excedeu o tempo de espera antes da etapa de navegador. A execução posterior, usando o frontend local temporariamente redirecionado, aprovou **1 caso**, em aproximadamente 15 s de duração total. Esse resultado é apresentado à parte dos 66 casos Vitest e não compõe a cobertura V8. [Log anonimizado da primeira tentativa](evidencias/entrega/EV-05_execucao-publico.txt) · [Log aprovado](evidencias/entrega/EV-05_execucao-validacao.txt) · [Treino concluído](evidencias/entrega/EV-05_01_treino-concluido.png) · [Histórico](evidencias/entrega/EV-05_02_historico.png)

Para repetir no Windows, mantenha o PostgreSQL de testes e o frontend dev em `localhost:3000` ativos. A configuração local do frontend deve apontar para a API de demonstração na porta 8080 antes do teste. No backend, com o Edge instalado:

```powershell
npm.cmd install --prefix dist/e2e-runtime --no-save --no-package-lock --ignore-scripts --no-audit --no-fund playwright-core@1.58.2
node --import tsx --test --test-reporter=tap test/e2e/treino.browser.test.mjs
```

## Evidências manuais conferidas

| Caso | Captura | O que a imagem documenta |
| --- | --- | --- |
| MAN-01 | [Tela inicial de login](evidencias/entrega/EV-02_01_login.png) | O retorno à tela e o acesso autenticado foram confirmados na execução manual. |
| MAN-02 | [Sequência da EV-02](#ev-02--sequência-para-o-relatório) | Home anonimizada, treino antes do início, sessão em andamento, conclusão e histórico. A captura da sessão não comprova o HTTP da segunda tentativa. |
| MAN-03 | [Resposta final](evidencias/entrega/MAN-03_02_resposta-final.png) | Conteúdo da resposta. A progressão foi observada durante a execução manual. |
| MAN-04 | [Foco no login](evidencias/entrega/MAN-04_01_foco-login.png) · [Coach aberto após Esc](evidencias/entrega/MAN-04_03_coach-apos-esc.png) | A tecla e o destino do foco após fechar foram relatados. A captura da área da conta ficou local. |
| MAN-06 | [Contraste do Bora!](../../../evidencias/MAN-06_01b_bora-contraste.png) · [Contraste da barra](../../../evidencias/MAN-06_01d_barra-contraste.png) | Estilos no Inspetor que sustentam os cálculos. |
| MAN-06 | [Área do Bora!](evidencias/entrega/MAN-06_02a_area-bora.png) · [Área de Abrir Coach](evidencias/entrega/MAN-06_02b_area-abrir-coach.png) · [Área de Fechar Coach](evidencias/entrega/MAN-06_02c_area-fechar-coach.png) | Medidas de 66,68 × 32, 64 × 64 e 36 × 36 px CSS. A saudação foi ocultada nas duas primeiras imagens. |
| MAN-06 | [Zoom de 200%](../../../evidencias/MAN-06_05_zoom-200.png) · [Selo cortado a 320 px](../../../evidencias/MAN-06_selo-concluido-cortado.png) | Selo legível a 200% e falha de legibilidade em 320 × 480 px. |

MAN-05 permaneceu não executado. A falha simulada do MAN-03 foi exercitada na suíte automatizada com mocks e permaneceu sem verificação manual. Os dois textos sobre imagens ficaram com contraste inconclusivo. A referência de 48 × 48 dp aparece como exemplo no CT-20 do guia. A comparação web registrada usa pixels CSS e explicita o critério da WCAG 2.2, enquanto o template cita WCAG 2.1 AA.
