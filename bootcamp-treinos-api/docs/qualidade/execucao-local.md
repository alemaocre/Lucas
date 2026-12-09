# Execução local com o banco original

A configuração local do backend foi conferida sem abrir conexão com o banco original. O `.env` do backend aponta para `bootcamp_treinos_api` em PostgreSQL local na porta 5433, com API em `http://localhost:8080`. O `.env` do frontend aponta para essa API, e o backend espera o frontend em `http://localhost:3000`.

Use dois terminais PowerShell novos. As variáveis ajustadas pelo Vitest existem apenas no processo dos testes. A limpeza abaixo também remove, do terminal atual, eventuais sobrescritas manuais. O projeto volta a ler seu `.env` normal.

## Backend

Se o contêiner original já existe e está parado, execute `docker compose start postgres` na pasta do backend. Se já está ativo, comece pela conferência da configuração.

```powershell
Set-Location "$env:USERPROFILE/Desktop/bootcamp-treinos-api"
@(
  'NODE_ENV', 'VITEST', 'DOTENV_CONFIG_PATH', 'DATABASE_URL',
  'PORT', 'API_BASE_URL', 'WEB_APP_BASE_URL', 'BETTER_AUTH_SECRET'
) | ForEach-Object { Remove-Item -LiteralPath "Env:$_" -ErrorAction SilentlyContinue }

node -r dotenv/config -e "try { const u = new URL(process.env.DATABASE_URL); if (!['postgres:', 'postgresql:'].includes(u.protocol) || !['localhost', '127.0.0.1', '[::1]'].includes(u.hostname) || u.port !== '5433' || u.pathname !== '/bootcamp_treinos_api' || u.search || u.hash) throw Error(); console.log('OK: banco original na porta 5433'); } catch { console.error('Destino diferente do banco original esperado'); process.exitCode = 1; }"
if ($LASTEXITCODE -eq 0) { pnpm dev }
```

## Frontend

```powershell
Set-Location "$env:USERPROFILE/Desktop/bootcamp-treinos-frontend"
@('NODE_ENV', 'VITEST', 'PORT', 'NEXT_PUBLIC_API_URL') |
  ForEach-Object { Remove-Item -LiteralPath "Env:$_" -ErrorAction SilentlyContinue }
pnpm dev --port 3000
```

Abra `http://localhost:3000` no navegador. A conferência do comando do backend imprime apenas o resultado da validação do destino. Os testes automatizados continuam com a configuração separada em `.env.test`.
