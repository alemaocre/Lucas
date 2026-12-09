# FIT.AI em outro computador

## Pré-requisitos

Instale Git, Docker Desktop, Node.js 24.x e pnpm 10.30.0. Abra dois terminais PowerShell. Depois que as alterações estiverem publicadas, obtenha o código, ou atualize sua cópia já existente:

```powershell
git clone https://github.com/alemaocre/Lucas.git
Set-Location Lucas
```

Os bancos de dados e os arquivos de ambiente são locais. O repositório contém esquema, migrações, testes e documentação. Dados que já existem neste computador, incluindo a demonstração, não são transferidos pelo Git.

## Backend e PostgreSQL

Na pasta `Lucas/bootcamp-treinos-api`:

```powershell
pnpm install --frozen-lockfile
docker compose up -d postgres
docker compose exec -T postgres pg_isready -U postgres
```

O Compose define o banco local regular `bootcamp_treinos_api` na porta `5433`. Crie um arquivo local `.env` com estes campos, preenchendo a senha do PostgreSQL conforme a configuração local. Se a senha tiver caracteres reservados, codifique-a na URL.

```dotenv
DATABASE_URL="postgresql://postgres:<SENHA_LOCAL>@localhost:5433/bootcamp_treinos_api"
BETTER_AUTH_SECRET="<SEGREDO_ALEATORIO_LOCAL>"
API_BASE_URL="http://localhost:8080"
WEB_APP_BASE_URL="http://localhost:3000"
PORT=8080
```

Gere ou obtenha o segredo do Better Auth localmente e guarde-o fora do Git. Para login Google, configure `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` no `.env` com uma aplicação OAuth autorizada para desenvolvimento. O URI de redirecionamento registrado deve ser `http://localhost:8080/api/auth/callback/google`. Se o app OAuth estiver em modo de teste, a conta usada deve estar autorizada. Para usar o Coach IA real, configure localmente `GOOGLE_GENERATIVE_AI_API_KEY` ou `OPENAI_API_KEY`. A suíte automatizada simula os dois provedores.

```powershell
pnpm exec prisma generate
# Somente para inicializar um banco de desenvolvimento novo e conferido:
pnpm exec prisma migrate deploy
pnpm dev
```

A API fica em `http://localhost:8080` e a documentação HTTP em `http://localhost:8080/docs`. Se já existir um banco com dados a preservar, mantenha a configuração existente e confira o histórico antes de aplicar migrações. Para voltar ao ambiente normal após configurar testes, use os [passos de execução local](execucao-local.md).

## Frontend

Em outro terminal, na pasta `Lucas/bootcamp-treinos-frontend`, crie um `.env` local com `NEXT_PUBLIC_API_URL=http://localhost:8080`. Execute:

```powershell
pnpm install --frozen-lockfile
pnpm dev --port 3000
```

Abra `http://localhost:3000/auth`.

## Banco exclusivo de testes

Na pasta do backend, crie o banco uma única vez se ainda não existir:

```powershell
docker compose exec -T postgres createdb -U postgres bootcamp_treinos_test
```

Crie `.env.test` localmente:

```dotenv
NODE_ENV=test
DATABASE_URL="postgresql://postgres:<SENHA_LOCAL>@localhost:5433/bootcamp_treinos_test"
```

Para aplicar as migrações no banco de testes, use o bloco abaixo na pasta do backend. Ele lê a URL do arquivo de teste, valida o destino sem imprimi-lo e restaura a variável do terminal ao terminar.

```powershell
$previousDatabaseUrl = $env:DATABASE_URL
try {
  $env:DATABASE_URL = node -e 'const {parse}=require("dotenv"); const fs=require("node:fs"); const value=parse(fs.readFileSync(".env.test")).DATABASE_URL; process.stdout.write(value ?? "");'
  if ($LASTEXITCODE -ne 0) { throw 'Falha ao ler a configuração de testes.' }
  node --import tsx --input-type=module -e 'import { validateTestDatabaseUrl } from "./src/lib/test-database.ts"; validateTestDatabaseUrl(process.env.DATABASE_URL);'
  if ($LASTEXITCODE -ne 0) { throw 'Destino de testes inválido.' }
  pnpm exec prisma migrate deploy
  if ($LASTEXITCODE -ne 0) { throw 'Falha na migração de testes.' }
} finally {
  $env:DATABASE_URL = $previousDatabaseUrl
  Remove-Variable previousDatabaseUrl
}
```

```powershell
pnpm test --project unit
pnpm test
pnpm test:coverage
pnpm build
```

O Vitest carrega `.env.test` antes de importar a API, confirma o banco conectado e cria os próprios dados de teste. Abra `coverage/index.html` no navegador para examinar o relatório gerado. Os resultados técnicos já coletados e a matriz estão no [índice de qualidade](README.md), junto ao [roteiro de testes manuais](roteiro-manual.md).

Para um ensaio manual com gravações no banco de testes, configure a API de demonstração com a URL de `bootcamp_treinos_test` em um processo separado. Use dados sintéticos, segredo Better Auth distinto e uma conta Google de teste autorizada.
