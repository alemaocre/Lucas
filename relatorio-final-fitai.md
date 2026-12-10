# Relatório Final de Testes de Software: FIT.AI

**Componente Curricular**: Qualidade e Teste de Software (VER-QTS001)
**Projeto Integrado**: Programação para Dispositivos Móveis
**Curso**: Tecnologia em Análise e Desenvolvimento de Sistemas (TADS)
**Instituição**: Instituto Federal de Educação, Ciência e Tecnologia do Rio Grande do Sul (IFRS) — Campus Veranópolis
**Docente Responsável**: Prof. Me. Lucas Miguel Hallmann
**Semestre Letivo**: 2026.2

---

## 1. Identificação do Projeto e Metadados de Execução

| Campo de identificação | Detalhamento |
| --- | --- |
| Nome da aplicação | FIT.AI — Sistema de Gestão e Prescrição Inteligente de Treinos |
| Arquitetura | Next.js 16 e React 19 no frontend. Fastify 5, TypeScript, Prisma 7, PostgreSQL 16 e Better Auth no backend. |
| Estudante / Desenvolvedor | Higor Alan Kercher |
| Repositórios | Frontend e backend no mesmo [repositório Git](https://github.com/alemaocre/Lucas), nas pastas [bootcamp-treinos-frontend](bootcamp-treinos-frontend/README.md) e [bootcamp-treinos-api](bootcamp-treinos-api/package.json). |
| Branch / Commit testado | `main` / `8725aed` como referência do código da aplicação. O roteiro automatizado de navegador e as evidências finais foram acrescentados localmente sobre essa base. |
| Período de homologação e testes | 08/12/2026 a 09/12/2026 |
| Versão da suíte de testes | Vitest **4.1.12** com cobertura V8 e Fastify `app.inject`. E2E executado à parte com Node.js e Playwright Core **1.58.2**. |

---

## 2. Sumário Executivo e Objetivos da Avaliação

Este trabalho avaliou a autenticação, a consistência exibida na página inicial, o ciclo de vida das sessões de treino, as estatísticas, o perfil e o Coach IA. O objetivo foi verificar as regras de negócio, a qualidade estrutural do backend e aspectos da interface relevantes para o uso em telas pequenas. A estratégia combinou unidade, integração HTTP, execução manual e automação em navegador. A suíte Vitest aprovou **66 de 66 testes** e o cenário E2E aprovado confirmou o fluxo de treino com persistência real no banco de testes. Os resultados da interface sustentam um parecer com ressalvas devido a problemas de contraste, foco e legibilidade em largura reduzida.

---

## 3. Escopo dos Testes


### 3.1. Funcionalidades Incluídas no Escopo (Testadas)

- Autenticação e autorização, incluindo sessão válida, acesso sem sessão, sessão vencida e entrada com Google no navegador.
- Página inicial e consistência, com isolamento de dados por usuário.
- Planos e sessões de treino, incluindo abertura, conclusão, concorrência e atualização do histórico.
- Estatísticas e perfil, com limites de período e atualização parcial.
- Coach IA, com provedores simulados na automação e resposta progressiva do Gemini observada manualmente.
- Interface em Firefox e fluxo real de treino em Edge via Playwright, com foco, contraste, área de toque, responsividade e zoom.

### 3.2. Funcionalidades Excluídas e Limitações do Escopo (Não Testadas)

- **MAN-05, leitor de tela:** não executado. O caso foi dispensado no recorte adotado para a entrega.
- **Coach IA:** o cenário de falha do SDK foi executado com mocks na integração. Sua apresentação e recuperação na interface não foram verificadas manualmente. A resposta real observada não respondeu à pergunta sobre o descanso entre séries.
- **Contraste sobre fotografia:** a razão exata do texto “Bora treinar hoje?” e do selo “Concluído” permaneceu inconclusiva. Os fundos renderizados variam com recorte, gradiente e, no selo, desfoque.
- **Concorrência na interface:** o MAN-02 confirmou uma única sessão no banco. O status HTTP da segunda tentativa manual ficou sem registro. O teste de integração verificou a rejeição concorrente.
- O teste Playwright usou sessão sintética. O OAuth real foi exercitado no MAN-01. A medição V8 cobre o código do backend instrumentado.

---

## 4. Ambiente, Dispositivos e Ferramentas de Teste


### 4.1. Matriz de Ambientes de Execução

| ID | Tipo de ambiente | Dispositivo ou navegador | SO / navegador | Viewport ou resolução | Conexão |
| --- | --- | --- | --- | --- | --- |
| ENV-01 | Computador local, API e banco em Docker | Node.js 24.18.0, pnpm 10.30.0 | Windows, Vitest 4.1.12 | Não aplicável | API via `app.inject` e PostgreSQL em `localhost:5433`. |
| ENV-02 | Computador local e emulação móvel | Mozilla Firefox 161.0.1 | Windows | **320 × 480 px, DPR 1** nas medições de área de toque. Zoom de **200%** verificado separadamente. | Frontend local e API de demonstração ligada ao banco de testes. Google e Gemini foram usados nos respectivos fluxos manuais. |
| ENV-03 | Navegador automatizado | Microsoft Edge via Playwright | Windows, Playwright Core 1.58.2 | **390 × 844 px** | Frontend local direcionado temporariamente à API na porta 18080, em loopback. Banco exclusivo de testes e sessão sintética. |

### 4.2. Ferramentas e Frameworks Utilizados

- **Vitest + V8** para unidade, integração e cobertura. **Fastify `app.inject`** para chamadas HTTP sem servidor de rede na suíte de integração.
- **PostgreSQL 16 via Docker**, Prisma e dados sintéticos. A conexão foi validada para usar `bootcamp_treinos_test`.
- **Firefox DevTools** para inspeção do contraste e dos alvos, simulação de viewport e zoom. **Playwright Core + Edge** para navegação automatizada.
- **TypeScript e ESLint** como verificações auxiliares, nos escopos documentados. [Build e verificações estáticas](bootcamp-treinos-api/docs/qualidade/evidencias/build.txt)

---

## 5. Estratégia e Metodologia de Teste Aplicada


### 5.1. Distribuição da Pirâmide de Testes

A suíte Vitest contém **30 testes unitários (45,45%)** e **36 testes de integração (54,55%)**, em um total de 66. A distribuição dá maior peso à integração porque autorização, concorrência e consistência dependem da interação entre API e banco. As verificações manuais e o **único E2E automatizado** complementam a suíte na interface e são contabilizados separadamente.

### 5.2. Técnicas Funcionais (Caixa-Preta)

- **Classes de equivalência:** sessão ausente, válida e vencida. Os casos isolam a condição de autenticação e mantêm a rota consultada.
- **Análise de valor limite:** o período inclusivo de 7 a 8 de dezembro contém sessões nos dias 7 e 8 e exclui as de 6 e 9. O intervalo invertido é um caso separado de validação.
- **Tabela de decisão e transição de estados:** dia sem sessão, sessão em andamento e sessão concluída. Foram verificados a abertura, o bloqueio de nova abertura, a conclusão e a preservação do primeiro horário de conclusão.

### 5.3. Técnicas Estruturais (Caixa-Branca)

O CFG abaixo representa o **callback transacional** de `StartWorkoutSession.execute`. A análise cobre as decisões explícitas de abertura. O mapeamento posterior do DTO e falhas implícitas de infraestrutura ficam fora do grafo. As saídas normais e excepcionais convergem no nó G.

```mermaid
flowchart LR
    A([A · Entrada]) --> B{B · Encontrou o dia autorizado com bloqueio?}
    B -->|Não| C[C · NotFoundError]
    B -->|Sim| D{D · Existe sessão em andamento?}
    D -->|Sim| E[E · SessionAlreadyStartedError]
    D -->|Não| F[F · Criar e retornar sessão]
    C --> G([G · Saída])
    E --> G
    F --> G
```

| Fórmula de McCabe | Aplicação | Resultado |
| --- | --- | ---: |
| Arestas e nós | $V(G)=E-N+2P=8-7+2\times1$ | **3** |
| Predicados | $V(G)=2+1$ | **3** |
| Regiões do grafo planar | 2 regiões internas + 1 região externa | **3** |

Os caminhos independentes são **A–B–C–G** (404), **A–B–D–E–G** (409) e **A–B–D–F–G** (201). Os CT-06, CT-07 e CT-10 cobrem decisões e resultados desse fluxo. A regressão concorrente também verifica a espera pelo bloqueio da linha e a reavaliação do estado. As metas adotadas foram **C0 ≥ 80%** de instruções e **C1 ≥ 75%** de ramos nos módulos avaliados. [Código do use case](bootcamp-treinos-api/src/usecases/StartWorkoutSession.ts) · [Análise de McCabe](bootcamp-treinos-api/docs/qualidade/mccabe.md)

### 5.4. Características Não-Funcionais

A inspeção de usabilidade foi orientada pelas heurísticas de Nielsen. A **visibilidade do estado do sistema** foi observada na conclusão, na consistência e na resposta progressiva do Coach. O corte do selo a 320 px prejudicou essa informação. No **controle e liberdade do usuário**, o login permitiu voltar e tentar novamente. No Coach, `Esc` manteve o chat aberto e o foco foi para a interface do Firefox após fechar pelo teclado. Na **prevenção de erros**, a API bloqueou a criação concorrente de uma segunda sessão. Na **correspondência com a tarefa do usuário**, a resposta real do Coach pediu mais informações e ofereceu outro plano, deixando sem resposta direta a pergunta sobre descanso. [Heurísticas de Nielsen](https://www.nngroup.com/articles/ten-usability-heuristics/)

A inspeção de acessibilidade tratou do contraste AA, do uso por teclado, do tamanho do alvo e do zoom. Para tamanho de alvo, foi usado o critério **2.5.8 da WCAG 2.2**. A referência de **48 × 48 dp** do CT-20 foi apresentada separadamente, como comparação acadêmica com medidas em pixels CSS. DPR 1 descreve a simulação e não estabelece uma conversão geral para dp. A avaliação se restringe aos elementos e aos cenários registrados. [WCAG 2.2, tamanho mínimo do alvo](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) · [Resultados de acessibilidade](bootcamp-treinos-api/docs/qualidade/resultados.md#man-06--contraste-no-tema-claro)

---

## 6. Planejamento e Execução dos Casos de Teste

Foram selecionados 26 registros rastreáveis. A amostra inclui cenários automatizados, observações manuais e limitações. Cada linha representa um cenário do relatório, inclusive quando agrega asserções relacionadas ou registra uma ausência de execução.

**Requisitos funcionais e de interface.** RF-01 autenticar e validar sessão. RF-02 apresentar o treino do dia e a consistência por titular. RF-03 calcular as estatísticas no intervalo informado. RF-04 iniciar e concluir sessões mantendo a integridade dos registros. RF-05 consultar e atualizar perfil. RF-06 receber mensagens e exibir respostas do Coach. RF-07 oferecer controles legíveis e operáveis na interface.

| ID Caso | RF | Módulo | Técnica | Nível | Cenário e Entradas | Resultado Esperado | Resultado Obtido | Artefato Testado | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| CT-01 | RF-01 | Autenticação | Equivalência | Integração | GET /home/2026-12-07 sem cookie | HTTP 401 com UNAUTHORIZED | HTTP 401 e código conferido | `src/routes/home.ts` | Passou. [VT](bootcamp-treinos-api/docs/qualidade/evidencias/vitest.txt) |
| CT-02 | RF-01 | Autenticação | Equivalência | Integração | GET /home/2026-12-07 com sessão válida | HTTP 200 | HTTP 200 com sequência inicial 0 | `src/lib/auth.ts + src/routes/home.ts` | Passou. [VT](bootcamp-treinos-api/docs/qualidade/evidencias/vitest.txt) |
| CT-03 | RF-02 | Home | Equivalência e isolamento | Integração | Consultar a home do titular após concluir sessão de outro usuário | Exibir apenas o treino e a consistência do titular | HTTP 200, treino do titular e sequência 0 | `src/usecases/GetHomeData.ts` | Passou. [VT](bootcamp-treinos-api/docs/qualidade/evidencias/vitest.txt) |
| CT-04 | RF-03 | Estatísticas | Valor limite | Integração | Intervalo 07–08/12, sessões em 06, 07, 08 e 09/12 | Incluir 07 e 08, excluir os dias vizinhos | 2 conclusões, 1.200 s e chaves de consistência dos dois dias | `src/usecases/GetStats.ts` | Passou. [VT](bootcamp-treinos-api/docs/qualidade/evidencias/vitest.txt) |
| CT-05 | RF-02 | Home | Equivalência inválida | Integração | GET /home/2026-02-30 | HTTP 400 | Data inexistente rejeitada com 400 | `src/routes/home.ts` | Passou. [VT](bootcamp-treinos-api/docs/qualidade/evidencias/vitest.txt) |
| CT-06 | RF-04 | Sessões | Caixa-branca, CFG/McCabe | Unidade | Simular dia ausente, sessão aberta e criação válida | Exceções nos dois primeiros caminhos e criação no terceiro | NotFoundError, SessionAlreadyStartedError e DTO com início em ISO nos caminhos correspondentes | `test/unit/workout-session.test.ts + src/usecases/StartWorkoutSession.ts` | Passou. [VT](bootcamp-treinos-api/docs/qualidade/evidencias/vitest.txt) |
| CT-07 | RF-04 | Sessões | FSM | Integração | Abrir, repetir POST, enviar PATCH inválido, concluir e reiniciar | 201, 409, 400, 200 e novo 201 | Códigos confirmados, conclusão persistida e novo ID ao reiniciar | `/workout-plans/:id/days/:dayId/sessions` | Passou. [VT](bootcamp-treinos-api/docs/qualidade/evidencias/vitest.txt) |
| CT-08 | RF-03 | Estatísticas | Validação e regressão | Integração | GET /stats com from=2026-12-08 e to=2026-12-07 | HTTP 400 | Antes HTTP 200, após correção HTTP 400 | `StatsQuerySchema em src/schemas/index.ts` | Falhou → corrigido. [EV-03](bootcamp-treinos-api/docs/qualidade/evidencias/entrega/EV-03_DEF-01_comparacao.png) |
| CT-09 | RF-04 | Sessões | FSM e regressão | Integração | Concluir e reenviar com horário posterior | Manter a data da primeira conclusão | Antes sobrescreveu, após correção preservou a data original no HTTP 200 e no banco | `src/usecases/UpdateWorkoutSession.ts` | Falhou → corrigido. [VT](bootcamp-treinos-api/docs/qualidade/evidencias/vitest.txt) |
| CT-10 | RF-04 | Sessões | Concorrência e FSM | Integração | Disparar dois POST enquanto a linha do dia está bloqueada | Um 201, um 409 e uma sessão aberta | A reprodução anterior gerou dois 201. A regressão confirmou 201/409 e uma sessão aberta | `src/usecases/StartWorkoutSession.ts` | Falhou → corrigido. [VT](bootcamp-treinos-api/docs/qualidade/evidencias/vitest.txt) |
| CT-11 | RF-05 | Perfil | Equivalência e atualização parcial | Integração | Consultar perfil vazio e fazer atualizações parciais | 404 quando vazio, manter campos anteriores em atualização parcial | 404 inicial e preservação dos dados confirmados | `src/routes/me.ts` | Passou. [VT](bootcamp-treinos-api/docs/qualidade/evidencias/vitest.txt) |
| CT-12 | RF-06 | Coach IA | Tabela de decisão | Integração com mock | Enviar mensagem inicial sem chave Google simulada | Selecionar OpenAI simulado e encaminhar stream | HTTP 200, stream e seleção de gpt-4o-mini confirmados | `test/integration/coach.test.ts` | Passou. [VT](bootcamp-treinos-api/docs/qualidade/evidencias/vitest.txt) |
| CT-13 | RF-06 | Coach IA | Tabela de decisão | Integração com mock | Enviar histórico com marcador de chave Google | Selecionar Gemini simulado e encaminhar histórico | HTTP 200, modelo gemini-3.5-flash-lite e encaminhamento confirmados | `test/integration/coach.test.ts` | Passou. [VT](bootcamp-treinos-api/docs/qualidade/evidencias/vitest.txt) |
| CT-14 | RF-06 | Coach IA | Falha injetada | Integração com mock | Simular uma exceção no SDK | HTTP 500 com INTERNAL_SERVER_ERROR | Contrato confirmado na API | `src/routes/ai.ts` | Passou. [VT](bootcamp-treinos-api/docs/qualidade/evidencias/vitest.txt) |
| CT-15 | RF-01 | Autenticação | Fluxo e recuperação | UI manual | Voltar do Google, tentar novamente e autenticar | Permitir nova tentativa e abrir área autenticada | Nova tentativa e acesso ao onboarding confirmados | `bootcamp-treinos-frontend/app/auth/_components/login-button.tsx` | Passou. [EV-02 / MAN-01](bootcamp-treinos-api/docs/qualidade/conferencia-entrega.md#evidências-manuais-conferidas) |
| CT-16 | RF-04 | Sessões | FSM e persistência | UI manual | Iniciar, recarregar, concluir e consultar histórico | Persistir após recarga e refletir conclusão no histórico | Uma sessão concluída, nenhuma aberta e estado final visível. HTTP da segunda aba sem registro. | `bootcamp-treinos-frontend/app/workout-plans/[id]/days/[dayId]/page.tsx + /stats` | Fluxo principal passou. [EV-02 / MAN-02](bootcamp-treinos-api/docs/qualidade/conferencia-entrega.md#evidências-manuais-conferidas) |
| CT-17 | RF-06 | Coach IA | Usabilidade | UI manual | Perguntar pelo descanso entre séries do treino atual | Mostrar resposta progressiva sobre o treino atual | Resposta progressiva. Pediu exercícios e objetivo e ofereceu um plano novo, sem responder ao descanso. | `bootcamp-treinos-frontend/app/_components/chat.tsx` | Com ressalva. [MAN-03](bootcamp-treinos-api/docs/qualidade/conferencia-entrega.md#evidências-manuais-conferidas) |
| CT-18 | RF-07 | Interface | Acessibilidade de teclado | UI manual | Navegar por teclado e abrir/fechar o Coach | Foco visível e retorno ao acionador ao fechar | Controles principais funcionaram. Esc manteve o chat aberto e o foco foi para a área da conta no Firefox. | `bootcamp-treinos-frontend/app/_components/chat.tsx + app/_components/chat-open-button.tsx` | Com ressalva. [MAN-04](bootcamp-treinos-api/docs/qualidade/conferencia-entrega.md#evidências-manuais-conferidas) |
| CT-19 | RF-07 | Interface | Contraste não textual | UI e cálculo | Ícones acionáveis não selecionados em tema claro | Mínimo de 3:1 | 2,29:1 após composição da transparência | `bootcamp-treinos-frontend/app/_components/nav-item.tsx` | Falhou. [Print](evidencias/MAN-06_01d_barra-contraste.png) |
| CT-20 | RF-07 | Interface | Área de toque | UI, 320 × 480 | Medir Bora!, Abrir Coach e Fechar Coach em px CSS | 24 × 24 px CSS na WCAG 2.2. Comparar separadamente com 48 × 48 dp, referência acadêmica. | 66,68 × 32, 64 × 64 e 36 × 36 px CSS. Os três alvos medidos têm pelo menos 24 × 24 px CSS. Só Abrir Coach alcança 48 × 48 na comparação numérica. | `bootcamp-treinos-frontend/app/page.tsx + app/_components/chat-open-button.tsx + app/_components/chat.tsx` | Atende ao critério 2.5.8 da WCAG 2.2 nos três alvos avaliados. Dois ficaram abaixo da referência acadêmica. [MAN-06](bootcamp-treinos-api/docs/qualidade/conferencia-entrega.md#evidências-manuais-conferidas) |
| CT-21 | RF-07 | Interface | Responsividade | UI manual | Abrir treino concluído em 320 × 480 px | Selo Concluído totalmente legível | Selo cortado | `bootcamp-treinos-frontend/app/_components/workout-day-card.tsx` | Falhou. [Print](evidencias/MAN-06_selo-concluido-cortado.png) |
| CT-22 | RF-07 | Interface | Ampliação e legibilidade | UI manual | Repetir a inspeção com zoom de 200% | Texto legível e controles essenciais acessíveis | Verificação passou e selo apareceu inteiro | `bootcamp-treinos-frontend/app/workout-plans/[id]/days/[dayId]/page.tsx` | Passou no cenário. [Print](evidencias/MAN-06_05_zoom-200.png) |
| CT-23 | RF-04 | Sessões | Aceitação, FSM e persistência | E2E automatizado | Sessão sintética em Edge, iniciar, recarregar, concluir e abrir histórico | Exigir login sem sessão, persistir treino e refletir conclusão | Redirecionamento, recargas, uma sessão concluída no banco e acesso ao histórico | `test/e2e/treino.browser.test.mjs` | Passou na execução válida. [EV-05](bootcamp-treinos-api/docs/qualidade/evidencias/entrega/EV-05_execucao-validacao.txt) |
| CT-24 | RF-07 | Interface | Leitor de tela | UI manual | MAN-05 previsto em login, home e treino | Anunciar controles e mudanças de estado | Sem execução | `bootcamp-treinos-frontend/app/auth/page.tsx + app/page.tsx` | Não executado. [Registro manual](bootcamp-treinos-api/docs/qualidade/conferencia-entrega.md#evidências-manuais-conferidas) |
| CT-25 | RF-07 | Interface | Contraste de texto | UI e cálculo | Texto do botão Bora! em estado normal | Mínimo de 4,5:1 | 4,82:1 | `bootcamp-treinos-frontend/app/page.tsx + components/ui/button.tsx` | Passou no estado normal. [Print](evidencias/MAN-06_01b_bora-contraste.png) |
| CT-26 | RF-07 | Interface | Contraste de texto sobre foto | UI e cálculo | Subtítulo da home e selo Concluído sobre fundos compostos | Mínimo de 4,5:1 no fundo efetivamente renderizado | Cenários de transparência calculados. Valores da tela não confirmados. | `bootcamp-treinos-frontend/app/page.tsx + app/_components/workout-day-card.tsx` | Inconclusivo. [MAN-06](bootcamp-treinos-api/docs/qualidade/conferencia-entrega.md#evidências-manuais-conferidas) |

[Matriz detalhada e correspondência com os casos manuais](bootcamp-treinos-api/docs/qualidade/matriz.md)

---

## 7. Evidências de Código de Teste Automatizado


### 7.1. Teste de Unidade (Vitest)

Trecho real de [workout-session.test.ts](bootcamp-treinos-api/test/unit/workout-session.test.ts), referente ao CT-06. O mock do Prisma permite controlar as decisões do callback e verificar se houve tentativa de gravação.

```typescript
import { beforeEach, expect, it, vi } from "vitest";

import {
  NotFoundError,
  SessionAlreadyStartedError,
} from "../../src/errors/index.js";

const mocks = vi.hoisted(() => ({
  query: vi.fn(),
  findFirst: vi.fn(),
  create: vi.fn(),
  updateManyAndReturn: vi.fn(),
  transaction: vi.fn(),
}));

vi.mock("../../src/lib/db.js", () => ({
  prisma: {
    $transaction: mocks.transaction,
    workoutSession: {
      findFirst: mocks.findFirst,
      updateManyAndReturn: mocks.updateManyAndReturn,
    },
  },
}));

import { StartWorkoutSession } from "../../src/usecases/StartWorkoutSession.js";
import { UpdateWorkoutSession } from "../../src/usecases/UpdateWorkoutSession.js";

const input = { userId: "owner", workoutPlanId: "plan", workoutDayId: "day" };
const startedAt = new Date("2026-12-07T15:00:00Z");
const sessionId = "session";

beforeEach(() => {
  vi.resetAllMocks();
  mocks.transaction.mockImplementation((run) =>
    run({
      $queryRaw: mocks.query,
      workoutSession: { findFirst: mocks.findFirst, create: mocks.create },
    }),
  );
});

it("não procura nem cria sessão quando o dia autorizado está ausente", async () => {
  mocks.query.mockResolvedValue([]);
  await expect(new StartWorkoutSession().execute(input)).rejects.toBeInstanceOf(
    NotFoundError,
  );
  expect(mocks.findFirst).not.toHaveBeenCalled();
  expect(mocks.create).not.toHaveBeenCalled();
});

it("não grava quando já há uma sessão aberta para o dia", async () => {
  mocks.query.mockResolvedValue([{ id: input.workoutDayId }]);
  mocks.findFirst.mockResolvedValue({ id: sessionId });
  await expect(new StartWorkoutSession().execute(input)).rejects.toBeInstanceOf(
    SessionAlreadyStartedError,
  );
  expect(mocks.create).not.toHaveBeenCalled();
});

it("mapeia uma sessão iniciada para o DTO com data ISO", async () => {
  mocks.query.mockResolvedValue([{ id: input.workoutDayId }]);
  mocks.findFirst.mockResolvedValue(null);
  mocks.create.mockResolvedValue({
    id: sessionId,
    startedAt,
    completedAt: null,
  });
  const result = await new StartWorkoutSession().execute(input);
  expect(mocks.create).toHaveBeenCalledWith({
    data: { workoutDayId: input.workoutDayId, startedAt: expect.any(Date) },
  });
  expect(result).toEqual({
    id: sessionId,
    startedAt: startedAt.toISOString(),
    completedAt: null,
  });
});
```

### 7.2. Teste de Integração de Rota (app.inject)

CT-08, trecho real da regressão do DEF-01 em [api.test.ts](bootcamp-treinos-api/test/integration/api.test.ts). A sessão de teste é criada pela fixture e a rota é exercitada por `app.inject`.

```typescript
  it("rejeita intervalo de datas invertido", async () => {
    const { headers } = await createUser();
    const response = await app.inject({
      url: "/stats?from=2026-12-08&to=2026-12-07",
      headers,
    });
    expect(response.statusCode).toBe(400);
  });
```

CT-13, trecho real de [coach.test.ts](bootcamp-treinos-api/test/integration/coach.test.ts). A asserção verifica o uso do provider Google simulado e o encaminhamento do histórico.

```typescript
it("envia o histórico existente ao mock Google", async () => {
  mocks.env.GOOGLE_GENERATIVE_AI_API_KEY = "mock-marker";
  const response = await callCoach({
    initialMessage: "Texto ignorado",
    messages: [{ id: "m1", role: "user", parts: [{ type: "text", text: "Meu histórico" }] }],
  });
  expect(response.statusCode).toBe(200);
  expect(mocks.google).toHaveBeenCalledWith("gemini-3.5-flash-lite");
  expect(mocks.openai).not.toHaveBeenCalled();
  expect(mocks.streamText).toHaveBeenCalledWith(expect.objectContaining({
    model: "google-mock",
    messages: [{ role: "user", content: [{ type: "text", text: "Meu histórico" }] }],
  }));
});
```

### 7.3. Cenário de Aceitação (Gherkin)

Cenário de aceitação derivado do fluxo E2E-01 executado em Playwright. O texto Gherkin documenta o comportamento observado. Sua execução por um runner Gherkin ficou fora do escopo.

```gherkin
# language: pt
Funcionalidade: Registrar uma sessão de treino

  Cenário: Concluir o treino após recarregar a página
    Dado que a pessoa está autenticada com uma sessão de teste
    E possui um plano ativo com um treino sem sessão iniciada no dia
    Quando abrir o treino pela home e acionar "Iniciar Treino"
    E recarregar a página
    Então a ação "Marcar como concluído" permanece disponível
    Quando acionar "Marcar como concluído" e recarregar a página
    Então o selo "Concluído" permanece visível
    E o banco contém uma única sessão concluída para o treino
    E a página de histórico pode ser aberta pela home
```

[Implementação E2E-01](bootcamp-treinos-api/test/e2e/treino.browser.test.mjs) · [Execução aprovada no navegador](bootcamp-treinos-api/docs/qualidade/evidencias/entrega/EV-05_execucao-validacao.txt)

---

## 8. Registro e Gestão de Defeitos Encontrados (Bug Tracking)


### 8.1. Tabela Consolidada de Anomalias

A severidade e a prioridade abaixo são classificações adotadas para este relatório, com base no impacto sobre a integridade e o uso dos dados de treino.

| ID Bug | Severidade | Prioridade | Módulo Afetado | Caso de Teste | Resumo do Defeito | Status Atual |
| --- | --- | --- | --- | --- | --- | --- |
| BUG-01 (DEF-01) | Média | Média | Estatísticas | CT-08 | Intervalo invertido recebia HTTP 200. A validação inicial verificava a data, mas admitia ordem invertida. O refinamento compara os limites e rejeita a inversão. | Corrigido e retestado. [EV-03](bootcamp-treinos-api/docs/qualidade/evidencias/entrega/EV-03_DEF-01_comparacao.png) |
| BUG-02 (DEF-02) | Alta | Alta | Sessões | CT-09 | Após a definição da [regra de preservação da primeira conclusão](bootcamp-treinos-api/docs/qualidade/regra-de-conclusao.md#primeira-conclusão-definitiva), o teste identificou uma inadequação: o reenvio sobrescrevia a primeira data, que deveria ser mantida. A gravação passou a ser condicionada a `completedAt IS NULL` e ao escopo autorizado. | Corrigido e retestado. [VT](bootcamp-treinos-api/docs/qualidade/evidencias/vitest.txt) |
| BUG-03 (DEF-03) | Alta | Alta | Sessões | CT-10 | Duas aberturas concorrentes podiam gravar sessões simultaneamente. O bloqueio do dia serializa a consulta e a criação. | Corrigido e retestado. [VT](bootcamp-treinos-api/docs/qualidade/evidencias/vitest.txt) |

Os achados manuais de contraste, foco e legibilidade foram mantidos como ressalvas de homologação. [Registro técnico dos defeitos e achados manuais](bootcamp-treinos-api/docs/qualidade/defeitos.md)

### 8.2. Ficha Detalhada do Defeito Crítico

O BUG-03, classificado como de **alta severidade**, foi selecionado pela relevância para a integridade dos registros de treino. Duas sessões abertas para o mesmo dia podem afetar o histórico e os indicadores de consistência.

- **Identificador / título:** BUG-03 (DEF-03), abertura concorrente de duas sessões para o mesmo dia.
- **Severidade / prioridade:** alta / alta, pela duplicação de registros e pelo impacto potencial no histórico.
- **Ambiente:** integração Fastify com PostgreSQL 16, massa sintética e banco isolado.
- **Reprodução histórica:** criar um dia sem sessão, iniciar a primeira requisição autenticada, pausar sua criação após a consulta, disparar outra abertura para o mesmo dia e, por fim, liberar a primeira requisição.
- **Observado:** as duas requisições retornaram HTTP 201 na reprodução controlada.
- **Esperado:** uma requisição retorna 201, a outra retorna 409 e o banco contém somente uma sessão em andamento.
- **Causa-raiz:** duas requisições podiam verificar a ausência de sessão antes de qualquer delas efetivar a criação.
- **Correção:** a transação bloqueia a linha do dia com `FOR NO KEY UPDATE`, consulta o estado já sob o bloqueio e cria a sessão somente se não houver uma em andamento. A regressão confirma os códigos HTTP e a quantidade persistida.
- **Evidência:** [Reprodução histórica](bootcamp-treinos-api/docs/qualidade/evidencias/reproducao-controlada.txt) · [Teste de integração](bootcamp-treinos-api/test/integration/api.test.ts) · [VT](bootcamp-treinos-api/docs/qualidade/evidencias/vitest.txt).

---

## 9. Métricas Consolidadas de Qualidade e Cobertura


### 9.1. Indicadores Globais de Execução

| Métrica | Valor Apurado | Meta | Conformidade |
| --- | --- | --- | --- |
| Casos selecionados para este relatório | 26 registros, incluindo falhas, limitações e um caso não executado | Mínimo de 12 casos | Atende ao mínimo quantitativo. |
| Total Vitest | **66 executados** em 8 arquivos. 30 unitários e 36 de integração. | Mínimo de 12 | Atende. |
| Aprovados / reprovados no Vitest | **66 / 0** após estabilização | 0 defeitos críticos abertos | A suíte não apresentou falhas. Os achados manuais seguem registrados separadamente. |
| Taxa de aprovação automatizada pós-estabilização | **100%** (66/66, Vitest) | ≥ 90% | Atende para o Vitest. |
| Tempo da suíte automatizada | **5,01 s** no log sem cobertura. Com cobertura, **5,47 s** no log arquivado e **5,64 s** na execução registrada no print. | ≤ 10 s | Atende nas três execuções documentadas. |
| E2E automatizado em navegador | **1 aprovado, 0 falhas** na execução válida, **15,03 s** de duração total. A primeira tentativa excedeu o tempo de compilação antes da etapa de navegador. | Evidenciar a execução em navegador | Caso validado. Resultado e tempo informados separadamente do Vitest. |

[Log Vitest](bootcamp-treinos-api/docs/qualidade/evidencias/vitest.txt) · [Log V8](bootcamp-treinos-api/docs/qualidade/evidencias/cobertura.txt) · [EV-05](bootcamp-treinos-api/docs/qualidade/evidencias/entrega/EV-05_execucao-validacao.txt) · [Primeira tentativa de E2E](bootcamp-treinos-api/docs/qualidade/evidencias/entrega/EV-05_execucao-publico.txt)

### 9.2. Cobertura Estrutural (C0/C1)

Os valores abaixo provêm do resumo V8 da aplicação. As colunas de declarações e ramos mostram cobertos/total. A coluna **Linhas Não Executadas** usa `lines.total − lines.covered`. A última coluna mostra C0/C1.

| Módulo (arquivo) | Declarações | Linhas Não Executadas | Ramos | Ramos Não Cobertos | Cobertura C0 / C1 |
| --- | ---: | ---: | ---: | ---: | --- |
| `src/app.ts` | 30/32 | 2 | 6/8 | 2 | 93,75% / 75,00% |
| `src/index.ts` | 0/5 | 5 | 0/0 | 0 | 0,00% / — (0 ramos) |
| `src/errors/index.ts` | 4/6 | 2 | 2/3 | 1 | 66,66% / 66,66% |
| `src/lib/auth.ts` | 2/2 | 0 | 4/4 | 0 | 100,00% / 100,00% |
| `src/lib/db.ts` | 2/2 | 0 | 4/4 | 0 | 100,00% / 100,00% |
| `src/lib/env.ts` | 2/2 | 0 | 0/0 | 0 | 100,00% / — (0 ramos) |
| `src/lib/test-database.ts` | 5/5 | 0 | 11/11 | 0 | 100,00% / 100,00% |
| `src/routes/ai.ts` | 29/29 | 0 | 10/10 | 0 | 100,00% / 100,00% |
| `src/routes/home.ts` | 9/11 | 2 | 2/2 | 0 | 81,81% / 100,00% |
| `src/routes/me.ts` | 25/25 | 0 | 8/8 | 0 | 100,00% / 100,00% |
| `src/routes/stats.ts` | 9/11 | 2 | 2/2 | 0 | 81,81% / 100,00% |
| `src/routes/workout-plan.ts` | 59/62 | 3 | 15/16 | 1 | 95,16% / 93,75% |
| `src/schemas/index.ts` | 23/23 | 0 | 0/0 | 0 | 100,00% / — (0 ramos) |
| `src/usecases/CreateWorkoutPlan.ts` | 12/13 | 1 | 3/4 | 1 | 92,30% / 75,00% |
| `src/usecases/GetHomeData.ts` | 33/33 | 0 | 12/12 | 0 | 100,00% / 100,00% |
| `src/usecases/GetStats.ts` | 49/49 | 0 | 24/24 | 0 | 100,00% / 100,00% |
| `src/usecases/GetUserTrainData.ts` | 6/7 | 1 | 7/8 | 1 | 85,71% / 87,50% |
| `src/usecases/GetWorkoutDay.ts` | 6/6 | 0 | 5/6 | 1 | 100,00% / 83,33% |
| `src/usecases/GetWorkoutPlan.ts` | 5/5 | 0 | 2/2 | 0 | 100,00% / 100,00% |
| `src/usecases/ListWorkoutPlans.ts` | 4/4 | 0 | 0/0 | 0 | 100,00% / — (0 ramos) |
| `src/usecases/StartWorkoutSession.ts` | 9/9 | 0 | 7/8 | 1 | 100,00% / 87,50% |
| `src/usecases/UpdateWorkoutSession.ts` | 6/6 | 0 | 9/10 | 1 | 100,00% / 90,00% |
| `src/usecases/UpsertUserTrainData.ts` | 4/5 | 1 | 9/10 | 1 | 80,00% / 90,00% |
| **TOTAL** | 333/352 | 19 | 142/152 | 10 | 94,60% / 93,42% |

- **C0:** **94,60%** (333/352), acima da meta de 80%. **C1:** **93,42%** (142/152), acima da meta de 75%. Funções **98,52%** (67/68) e linhas **94,44%** (323/342).
- Os arquivos dos módulos funcionais avaliados atendem às metas nos critérios aplicáveis. `CreateWorkoutPlan.ts` alcançou exatamente 75% em C1 e `UpsertUserTrainData.ts`, exatamente 80% em C0. No agregado, o ponto de entrada `src/index.ts` tem C0 de 0% e zero ramos instrumentados. `src/errors/index.ts` tem C0 e C1 de 66,66%. Os arquivos sem ramos aparecem com 100% por convenção no HTML V8 e estão indicados na tabela por sua contagem 0/0.
- **Complexidade ciclomática:** $V(G)=3$ no callback transacional de início do treino, conforme o CFG da seção 5.3.
- **DRE (Pressman):** $DRE=E/(E+D)$, em que E representa defeitos detectados antes da entrega e D os identificados depois. O valor fica **indisponível** porque não há janela pós-entrega observada nem contagem confirmada de D. Os três defeitos estudados e a aprovação da suíte não permitem assumir D igual a zero.

[Resumo JSON do V8](bootcamp-treinos-api/docs/qualidade/evidencias/coverage-summary.json) · [Metas por módulo](bootcamp-treinos-api/docs/qualidade/resultados.md#conferência-das-metas-por-módulo)

---

## 10. Parecer Técnico Final e Decisão de Homologação

> **Parecer: APROVADO COM RESSALVAS para demonstração acadêmica.**
>
> **Classificação de liberação:** versão candidata para demonstração acadêmica, sobre a referência `8725aed`.

1. **Correção dos defeitos:** as regressões confirmaram a rejeição de intervalo invertido, a preservação da primeira conclusão e o bloqueio da segunda abertura concorrente.
2. **Qualidade estrutural e funcional:** a suíte Vitest aprovou 66 testes, o E2E validou a persistência do treino em navegador e os módulos funcionais atingiram as metas aplicáveis de instruções e ramos.
3. **Ressalvas de interface:** ícones acionáveis não selecionados com **2,29:1**, selo de conclusão cortado em **320 × 480 px**, comportamento de `Esc` e retorno de foco no Coach. Os contrastes sobre imagens permaneceram inconclusivos, a avaliação por leitor de tela ficou sem execução e o Coach real não respondeu diretamente à pergunta sobre o descanso. O zoom de 200% passou no cenário verificado. O parecer se restringe ao escopo testado.

---

## 11. Apêndice de Evidências Obrigatórias

| ID | Item | Obrigatório? | Onde Anexar | Status |
| --- | --- | --- | --- | --- |
| EV-01 | Execução da suíte e relatório de cobertura | Sim | Figuras 1–2 e [log sem cobertura](bootcamp-treinos-api/docs/qualidade/evidencias/vitest.txt) | Anexada |
| EV-02 | Fluxo E2E manual, do login ao histórico do treino | Sim | Figuras 3–8 | Anexada |
| EV-03 | Antes e depois do DEF-01 | Sim | Figura 9 e logs de origem | Anexada |
| EV-04 | Saída de execução Gherkin | Não, bônus | O cenário está descrito na seção 7.3 | Não executada em runner Gherkin |
| EV-05 | E2E automatizado em navegador | Bônus no template e requisito do nível avançado do guia | Figuras 10–11 e [log Playwright](bootcamp-treinos-api/docs/qualidade/evidencias/entrega/EV-05_execucao-validacao.txt) | Anexada |

**EV-01 — suíte e cobertura**

![Figura 1. Terminal com os 66 testes aprovados em oito arquivos e o resumo V8](evidencias/EV-01-Testes-e-Cobertura.jpeg)

![Figura 2. Relatório HTML V8 com os quatro percentuais de cobertura](evidencias/EV-01B-Relatorio-Cobertura.jpeg)

**EV-02 — fluxo manual, capturas selecionadas**

![Figura 3. Tela de entrada do FIT.AI](bootcamp-treinos-api/docs/qualidade/evidencias/entrega/EV-02_01_login.png)

![Figura 4. Home e consistência inicial, com o nome ocultado](bootcamp-treinos-api/docs/qualidade/evidencias/entrega/EV-02_02_home.png)

![Figura 5. Treino antes de iniciar](bootcamp-treinos-api/docs/qualidade/evidencias/entrega/EV-02_03_antes-do-inicio.png)

![Figura 6. Sessão em andamento após recarga](bootcamp-treinos-api/docs/qualidade/evidencias/entrega/EV-02_04_sessao-em-andamento.png)

![Figura 7. Treino concluído](bootcamp-treinos-api/docs/qualidade/evidencias/entrega/EV-02_05_concluido.png)

![Figura 8. Histórico após conclusão](bootcamp-treinos-api/docs/qualidade/evidencias/entrega/EV-02_06_historico.png)

**EV-03 — comparação do mesmo defeito antes e depois da correção**

![Figura 9. Excertos reais do DEF-01, com HTTP 200 indevido e regressão aprovada após corrigir](bootcamp-treinos-api/docs/qualidade/evidencias/entrega/EV-03_DEF-01_comparacao.png)

A imagem apresenta excertos dos arquivos de execução, com identificação de origem. [Registro anterior à correção](bootcamp-treinos-api/docs/qualidade/evidencias/entrega/EV-03_01_DEF-01_antes.txt) · [Execução direcionada após a correção](bootcamp-treinos-api/docs/qualidade/evidencias/entrega/EV-03_02_DEF-01_depois-publico.txt).

**EV-05 — cenário automatizado no Edge**

![Figura 10. Selo de conclusão registrado pelo Playwright](bootcamp-treinos-api/docs/qualidade/evidencias/entrega/EV-05_01_treino-concluido.png)

![Figura 11. Histórico acessado pelo cenário Playwright](bootcamp-treinos-api/docs/qualidade/evidencias/entrega/EV-05_02_historico.png)

**Evidências complementares do MAN-06**

![Figura 12. Inspeção do fundo do botão Bora no estado normal](evidencias/MAN-06_01b_bora-contraste.png)

![Figura 13. Inspeção da cor com transparência de um ícone não selecionado](evidencias/MAN-06_01d_barra-contraste.png)

![Figura 14. Selo Concluído cortado em 320 por 480 pixels](evidencias/MAN-06_selo-concluido-cortado.png)

![Figura 15. Selo legível com zoom de 200 por cento](evidencias/MAN-06_05_zoom-200.png)

[Índice de evidências manuais e medidas de área de toque](bootcamp-treinos-api/docs/qualidade/conferencia-entrega.md#evidências-manuais-conferidas)

---

## 12. Lições Aprendidas (Reflexão Individual)

**O que os testes revelaram de surpreendente?**

O que me surpreendeu foi perceber que, mesmo com o aplicativo funcionando normalmente, os testes automatizados conseguiram identificar problemas que eu dificilmente perceberia durante o uso comum, principalmente na abertura simultânea de sessões de treino.

**O que eu faria diferente?**

Iniciaria o desenvolvimento dos testes juntamente com a implementação das funcionalidades, em vez de concentrá-los na etapa final do aplicativo. Também organizaria as evidências desde as primeiras execuções, facilitando a documentação dos resultados.

**Minha principal contribuição neste trabalho:**

Minha principal contribuição foi acompanhar o desenvolvimento e a execução dos testes, analisar os resultados, identificar problemas e validar as correções realizadas. Também realizei testes manuais da interface e organizei as evidências, utilizando a IA como ferramenta de apoio durante o processo.

---

## 13. Checklist de Entrega Mínima

- [x] 12 ou mais casos próprios com RF, técnica, artefato e status.
- [x] Equivalência, análise de valor limite, tabela de decisão ou FSM, caixa-branca com McCabe e casos não funcionais.
- [x] Três defeitos reais com reprodução, causa-raiz, correção e rastreabilidade.
- [x] Evidências EV-01 a EV-03 anexadas e EV-05 incluída.
- [x] Métricas da seção 9 preenchidas com os números apurados e com a limitação do DRE explícita.
- [x] Parecer da seção 10 embasado nas métricas e nos achados manuais.
- [x] Identificação, metadados, lições aprendidas e autoavaliação preenchidos.
- [x] Marcações de confirmação removidas após o preenchimento.

---

## 14. Autoavaliação Pré-Entrega

| Critério da Rubrica | Minha Nota (0–10) | Justificativa em uma frase |
| --- | ---: | --- |
| 1. Rigor Metodológico e Técnicas de Caixa-Preta | 9,5 | Foram utilizadas diferentes técnicas de teste, com casos rastreáveis e quantidade superior ao mínimo exigido, embora alguns cenários manuais tenham sido parcialmente validados. |
| 2. Testes de Caixa-Branca e Cobertura Estrutural | 9,5 | As metas de cobertura dos módulos funcionais foram atingidas e a complexidade ciclomática foi demonstrada pelas três fórmulas de McCabe, embora alguns arquivos auxiliares apresentem cobertura inferior. |
| 3. Testes Não-Funcionais (UX e Acessibilidade) | 8,5 | Foram realizadas verificações de usabilidade e acessibilidade, mas algumas avaliações ficaram inconclusivas ou não foram executadas. |
| 4. Gestão de Defeitos e Rastreabilidade | 9,5 | Foram documentados três defeitos corrigidos, com causas, testes de regressão e evidências, embora nem todos possuam o mesmo nível de detalhamento visual. |
| 5. Automação e Qualidade do Código de Teste | 10,0 | Foram desenvolvidos 66 testes Vitest e um E2E automatizado, utilizando mocks, banco isolado e diferentes estratégias de teste. |
| 6. Organização, Clareza Técnica e Conclusão | 9,5 | O relatório preserva a estrutura solicitada, apresenta evidências, métricas, limitações e um parecer técnico fundamentado. |

**Nota ponderada da autoavaliação: 9,40.**
