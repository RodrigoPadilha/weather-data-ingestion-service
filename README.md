# Serviço de Ingestão de Dados Meteorológicos

Serviço backend desenvolvido em **Node.js + NestJS + TypeScript** que recebe dados meteorológicos em múltiplos formatos (JSON, XML, CSV), normaliza unidades e armazena os dados em PostgreSQL.

## Arquitetura

O projeto segue **Clean Architecture**, organizado nas seguintes camadas:

```
src/
├── domain/           # Regras de negócio puras
│   ├── entities/
│   ├── repositories/
│   └── converters/
├── application/      # Casos de uso
│   ├── use-cases/
│   └── dto/
├── infrastructure/   # Detalhes técnicos
│   ├── database/
│   ├── repositories/
│   ├── parsers/
│   ├── factories/
│   ├── queue/
│   └── filters/
├── interfaces/       # Controllers HTTP
│   └── http/controllers/
└── modules/          # Módulos NestJS
```

### Design Patterns

- **Strategy Pattern**: Parsers para cada formato (JSON, XML, CSV) implementam a interface `WeatherParser`
- **Factory Pattern**: `ParserFactory` seleciona o parser correto com base no `content-type`

## Tecnologias

- Node.js + NestJS + TypeScript
- PostgreSQL + Prisma ORM
- Redis + BullMQ (filas assíncronas)
- class-validator, class-transformer (validação)
- csv-parser, xml2js (parsing)
- Multer (upload de arquivos)
- Jest (testes)
- Docker + Docker Compose

## Pré-requisitos

- Node.js 18+
- PostgreSQL (ou use Docker)
- Redis (ou use Docker)

## Instalação

```bash
npm install
```

## Configuração

Copie o arquivo de exemplo e ajuste as variáveis:

```bash
cp .env.example .env
```

Variáveis disponíveis:
- `DATABASE_URL` - URL de conexão PostgreSQL
- `REDIS_HOST` - Host do Redis (default: localhost)
- `REDIS_PORT` - Porta do Redis (default: 6379)
- `PORT` - Porta da API (default: 3000)
- `BATCH_SIZE` - Tamanho do lote (default: 10)
- `QUEUE_ATTEMPTS` - Tentativas de retry do job (default: 3)
- `QUEUE_BACKOFF_DELAY` - Delay do backoff em ms (default: 1000)
- `UPLOAD_DIR` - Diretório de upload temporário
- `THROTTLE_TTL` - Janela do rate limit em segundos (default: 60)
- `THROTTLE_LIMIT` - Requisições por IP na janela (default: 10)

## Banco de Dados

Execute as migrações:

```bash
npm run prisma:migrate
```

## Rodar o Projeto

### Localmente

Subir Postgres e Redis (Docker):

```bash
docker-compose -f docker-compose.dev.yml up -d
npm run prisma:migrate
npm run start:dev
```

### Com Docker (stack completa)

```bash
docker-compose up
```

Isso sobe:
- PostgreSQL na porta 5432
- Redis na porta 6379
- API na porta 3000

O container da API executa as migrações automaticamente na inicialização.

## Testes

### Testes Unitários

```bash
npm run test
```

### Testes de Integração (e2e)

Requer PostgreSQL e Redis rodando (ex: `docker-compose up -d postgres redis`):

```bash
# Subir infraestrutura
docker-compose up -d postgres redis

# Executar migrações (se necessário)
npm run prisma:migrate

# Rodar testes e2e
npm run test:e2e
```

## API

### POST /weather

Recebe upload de arquivo com dados meteorológicos (JSON, XML ou CSV).

**Content-Type aceitos:**
- `application/json`
- `application/xml` ou `text/xml`
- `text/csv`

**Exemplo (JSON):**

```bash
curl -X POST http://localhost:3000/weather \
  -F "file=@weather.json"
```

Arquivo `weather.json`:
```json
{
  "city": "São Paulo",
  "temperature": 25,
  "temperatureUnit": "celsius",
  "windSpeed": 5,
  "windSpeedUnit": "ms",
  "humidity": 70,
  "timestamp": "2024-03-07T12:00:00Z"
}
```

**Unidades suportadas:**
- Temperatura: `celsius`, `c`, `fahrenheit`, `f`, `kelvin`, `k`
- Velocidade do vento: `ms`, `m/s`, `mph`, `kmh`, `km/h`

**Resposta (201):**
```json
{
  "message": "Weather data queued for processing",
  "jobId": "1"
}
```

### GET /weather?city={cidade}

Retorna dados meteorológicos filtrados por cidade.

**Paginação e filtros:**
- `page` - Página (default: 1)
- `limit` - Itens por página (default: 50, max: 100)
- `from` - Data inicial (ISO 8601)
- `to` - Data final (ISO 8601)

Exemplo com paginação: `GET /weather?city=São%20Paulo&page=1&limit=20`

### GET /health

Health check para monitoramento (database + memory).

```bash
curl "http://localhost:3000/weather?city=São%20Paulo"
```

**Resposta (200):**
```json
{
  "data": [
    {
      "city": "São Paulo",
      "temperatureC": 25,
      "windSpeedMs": 5,
      "humidity": 70,
      "timestamp": "2024-03-07T12:00:00.000Z"
    }
  ]
}
```

## Tratamento de Erros

- **400** - Dados inválidos ou parâmetros faltando
- **415** - Formato de arquivo não suportado
- **500** - Erro interno do servidor

## Performance

- **Batch inserts**: múltiplos registros são inseridos em lotes (100 por vez)
- **Streaming CSV**: arquivos CSV grandes podem ser processados em streaming (método `parseStream` do `CsvWeatherParser`)

## Scripts

| Comando | Descrição |
|---------|-----------|
| `npm install` | Instalar dependências |
| `npm run start:dev` | Rodar em modo desenvolvimento |
| `npm run build` | Compilar o projeto |
| `npm run test` | Rodar testes unitários |
| `npm run test:e2e` | Rodar testes de integração |
| `npm run lint` | Executar ESLint |
| `npm run format` | Formatar código com Prettier |
| `npm run prisma:migrate` | Executar migrações (dev) |
| `npm run prisma:migrate:deploy` | Executar migrações (produção) |
| `docker-compose up` | Subir toda a stack |
