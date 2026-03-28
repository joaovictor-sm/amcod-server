# Amcod API

API REST da galeria de partituras musicais Amcod. Permite armazenar, organizar e visualizar partituras em PDF integradas ao Google Drive.

## Tecnologias

- **Runtime:** Node.js 24 + TypeScript
- **Framework:** Fastify
- **ORM:** Drizzle ORM
- **Banco de dados:** PostgreSQL
- **Validação:** Zod
- **Autenticação:** JWT
- **Storage:** Google Drive API (OAuth2)
- **Documentação:** Swagger + Scalar
- **Linter/Formatter:** Biome
- **Package manager:** pnpm
- **Container:** Docker

## Arquitetura
```
Frontend → API (Fastify) → PostgreSQL (metadados)
                         → Google Drive API (PDFs)
```

Os PDFs são armazenados no Google Drive e servidos via proxy pela API — o usuário nunca interage diretamente com o Drive.

## Pré-requisitos

- Node.js 24+
- pnpm
- Docker
- Conta Google com projeto no Google Cloud Console

## Configuração

### 1. Clone o repositório e instale as dependências
```bash
git clone https://github.com/seu-usuario/amcod.git
cd amcod/server
pnpm install
```

### 2. Configure as variáveis de ambiente
```bash
cp .env.example .env
```

Preencha o `.env` com suas credenciais:
```env
# Server
PORT=3333

# Auth
JWT_SECRET=           # gere com: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
AUTH_REQUIRED=true    # false para desativar autenticação

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/amcod

# Google Drive
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REFRESH_TOKEN=
GOOGLE_DRIVE_FOLDER_ID=
```

### 3. Configure o Google Drive

1. Acesse o [Google Cloud Console](https://console.cloud.google.com)
2. Crie um projeto e ative a **Google Drive API**
3. Crie credenciais do tipo **OAuth 2.0 Client ID** (Aplicativo da Web)
4. Adicione `https://developers.google.com/oauthplayground` como URI de redirecionamento autorizado
5. Acesse o [OAuth Playground](https://developers.google.com/oauthplayground)
6. Configure suas credenciais OAuth e autorize o escopo `https://www.googleapis.com/auth/drive`
7. Gere o `refresh_token` e copie para o `.env`
8. Crie uma pasta no Google Drive e copie o ID da URL para `GOOGLE_DRIVE_FOLDER_ID`

### 4. Suba o banco de dados
```bash
docker compose up -d
```

### 5. Execute as migrations
```bash
pnpm db:migrate
```

### 6. Inicie o servidor
```bash
pnpm dev
```

O servidor estará disponível em `http://localhost:3333`.

## Documentação

A documentação interativa da API está disponível em:
```
http://localhost:3333/docs
```

## Endpoints

### Auth

| Método | Rota | Descrição | Acesso |
|--------|------|-----------|--------|
| POST | `/auth/register` | Cadastrar usuário | Público |
| POST | `/auth/login` | Autenticar usuário | Público |

### Instrumentos

| Método | Rota | Descrição | Acesso |
|--------|------|-----------|--------|
| GET | `/instrumentos` | Listar instrumentos | Autenticado |
| POST | `/instrumentos` | Criar instrumento | Admin |

### Partituras

| Método | Rota | Descrição | Acesso |
|--------|------|-----------|--------|
| GET | `/partituras` | Listar partituras | Autenticado |
| GET | `/partituras/:id` | Buscar partitura por ID | Autenticado |
| GET | `/partituras/:id/pdf` | Visualizar PDF | Autenticado |
| POST | `/partituras` | Criar partitura | Admin |
| DELETE | `/partituras/:id` | Deletar partitura | Admin |

### Filtros disponíveis em `GET /partituras`

| Query param | Tipo | Descrição |
|-------------|------|-----------|
| `nome` | string | Busca parcial e case-insensitive pelo nome |
| `instrumentoId` | uuid | Filtra por instrumento |

## Banco de dados

### Tabelas

**users**
| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | uuid | Identificador único |
| name | text | Nome do usuário |
| email | text | E-mail único |
| password_hash | text | Senha criptografada |
| role | enum | `admin` ou `user` |
| created_at | timestamp | Data de criação |

**instrumentos**
| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | uuid | Identificador único |
| nome | text | Nome do instrumento |

**partituras**
| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | uuid | Identificador único |
| nome | text | Nome da partitura |
| compositor | text | Nome do compositor |
| instrumento_id | uuid | FK para instrumentos |
| drive_file_id | text | ID do arquivo no Google Drive |
| created_at | timestamp | Data de criação |

## Scripts
```bash
pnpm dev          # Inicia em modo desenvolvimento com hot reload
pnpm build        # Compila para produção
pnpm start        # Inicia a versão compilada
pnpm db:generate  # Gera as migrations
pnpm db:migrate   # Aplica as migrations
pnpm db:studio    # Abre o Drizzle Studio
pnpm lint         # Executa o linter
pnpm format       # Formata o código
pnpm check        # Lint + format juntos
```

## PDF Delivery

A API suporta duas estratégias de entrega de PDFs, configurável via variável de ambiente:
```env
PDF_DELIVERY_STRATEGY=proxy           # API faz proxy do PDF (padrão)
PDF_DELIVERY_STRATEGY=temporary-link  # Retorna link temporário do Drive
```

A estratégia `proxy` é recomendada pois o usuário nunca tem acesso direto ao Google Drive.

## Autenticação

A autenticação pode ser desativada via variável de ambiente:
```env
AUTH_REQUIRED=false
```

Útil para desenvolvimento ou para tornar a galeria pública.

## Hospedagem

Recomendado para o free tier:

- **API:** Railway ou Render
- **Banco:** PostgreSQL gerenciado pelo Railway ou Render
- **Storage:** Google Drive (15GB gratuitos ≈ 7.500 partituras de 2MB)
