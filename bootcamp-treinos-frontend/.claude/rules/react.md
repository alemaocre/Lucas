# React e Next.js

## Componentes

- SEMPRE use componentes do shadcn/ui (`Button`, `Input`, `Card`, `Badge`, `Avatar`...); verifique antes de criar um novo.
- NUNCA crie mais de um componente no mesmo arquivo.
- NUNCA verifique autenticação no middleware; faça a checagem no server component da página.
- Server Components por padrão; use `"use client"` apenas quando houver estado, efeitos ou eventos.
- Não busque dados no cliente quando a página pode buscar no servidor.
- Componentes de página ficam em `app/<rota>/page.tsx`; auxiliares em `_components/`.
- Props sempre tipadas; evite `React.FC`.
- Use `cn` de `@/lib/utils` para compor classes condicionais.

## Dados no servidor

- Use `requireUser` para páginas que exigem login.
- Use `ensureUserWithPlan` para páginas que exigem que o usuário tenha um plano; ele redireciona para `/onboarding` quando necessário.
- Chame os endpoints com `{ headers: requestHeaders, cache: "no-store" }`.
- Não use `fetch` direto; use o client gerado pelo Orval.

## Client e estado

- Estado de query string com `nuqs` (`useQueryState`).
- Formulários com `react-hook-form` + `zodResolver`.
- Use `sonner`/alertas apenas quando necessário; feedback padrão é visual no próprio componente.

## Cache Components

- O projeto usa `cacheComponents: true`. Páginas que acessam `headers()`/`cookies()`/`fetch` dinâmico devem declarar `export const instant = false;` ou envolver o acesso em `<Suspense>`.
- Não remova `instant = false` sem validar o build.

## Acessibilidade

- Todo botão de ícone precisa de `aria-label` ou texto visível.
- Imagens com `next/image` e `alt` significativo.
