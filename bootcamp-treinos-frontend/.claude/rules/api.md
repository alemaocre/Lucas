# API

## Client tipado

- O client é gerado pelo Orval a partir do Swagger da API:
  ```bash
  pnpm exec orval
  ```
- Configuração em `orval.config.ts` (importa `defineConfig` de `"orval"`).
- O mutator é `app/_lib/api/fetch.ts` e deve seguir o contrato do Orval:
  ```ts
  export const customFetch = async <T>(input: string, init?: RequestInit): Promise<T>
  ```
  Ele retorna `{ data, status, headers }`, não um `Response` cru.
- A URL base vem de `NEXT_PUBLIC_API_URL`; as requisições usam `credentials: "include"`.

## Uso no servidor

```ts
const { requestHeaders } = await ensureUserWithPlan();
const result = await getHomeData({
  headers: requestHeaders,
  cache: "no-store",
});

if (result.status !== 200) {
  notFound();
}

const data = result.data;
```

## Uso no cliente

- Ações de mutação ficam em `_actions.ts` com `"use server"` e chamam o client gerado.
- Após mutations, invalide a rota com `revalidatePath`.
- O chat usa `DefaultChatTransport` apontando para `NEXT_PUBLIC_API_URL + "/ai"` com `credentials: "include"`.

## Contratos

- Não altere manualmente os tipos gerados.
- Se a API mudar, regenere o client e rode o build.
- Respostas de erro também têm `data`; sempre verifique o `status` antes de usar o corpo.
- SEMPRE use Context7 para consultar a documentação das bibliotecas antes de usá-las.
