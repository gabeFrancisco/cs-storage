# CS Storage

Sistema web para gerenciamento de uma loja de informática: produtos e categorias, caixa, dívidas, produtos em falta, ordens de serviço e orçamentos.

## Visão geral

O projeto é dividido em uma interface Angular e uma API REST Laravel. A interface mantém a experiência administrativa em páginas responsivas com tabelas e modais, enquanto o backend concentra autenticação, validação, regras de negócio e persistência em banco relacional.

### Principais funcionalidades

- Cadastro e autenticação de usuários.
- Dashboard com totais de caixa e dívidas.
- Controle de entradas e saídas do caixa.
- Gestão de categorias e produtos.
- Cadastro de produtos em falta e controle de compra.
- Registro de dívidas e respectivos clientes.
- Criação, consulta e atualização de ordens de serviço.
- Emissão e consulta de orçamentos.
- Preferências de usuário e dados do perfil.
- Interface em português brasileiro e formatação monetária localizada.

## Arquitetura

```mermaid
flowchart LR
    Browser["Navegador"] --> Angular["Angular 19<br/>SPA + Tailwind CSS"]
    Angular -->|HTTP /api<br/>Cookie HttpOnly| Nginx["Nginx"]
    Nginx --> PHP["PHP-FPM 8.2"]
    PHP --> Laravel["Laravel 12 API"]
    Laravel --> Routes["Routes"]
    Routes --> Middleware["Middleware de autenticação"]
    Middleware --> Controllers["Controllers"]
    Controllers --> Requests["Form Requests"]
    Controllers --> Services["Services"]
    Services --> Models["Eloquent Models"]
    Models --> DB[("PostgreSQL / banco configurado")]
```

### Frontend

- **Framework:** Angular 19, em modo modular.
- **Estilos:** Tailwind CSS 3 e CSS específico dos componentes.
- **Comunicação:** Angular `HttpClient` com o endereço da API definido em `src/environments/environment*.ts`.
- **Rotas:** páginas de dashboard, categorias, produtos, produtos em falta, ordens de serviço, orçamentos e usuário.
- **Organização:** páginas, componentes reutilizáveis, serviços HTTP, pipes e modelos separados por responsabilidade.
- **Sessão:** as requisições enviam cookies por credenciais e um interceptor redireciona para `/login` quando recebe `401`.

### Backend

- **Framework:** Laravel 12 sobre PHP 8.2.
- **Padrão interno:** controllers recebem as requisições, form requests fazem validações específicas e services concentram regras de persistência.
- **Dados:** modelos Eloquent representam usuários, clientes, endereços, caixa, categorias, produtos, dívidas, produtos em falta, ordens de serviço e orçamentos.
- **Banco:** PostgreSQL no ambiente local configurado atualmente pelo `.env`; o projeto também aceita qualquer conexão compatível configurada pelo Laravel.
- **Autenticação:** Laravel Sanctum cria tokens pessoais. O login grava um cookie `access_token`; o middleware `CookieTokenMiddleware` valida esse cookie nas rotas privadas.
- **API:** as rotas públicas são cadastro e login; os demais recursos ficam em um grupo protegido por middleware.

## Estrutura do repositório

```text
cs-storage/
├── docker-compose.yml
├── nginx/conf.d/default.conf
├── backend/cs-storage-core/
│   ├── app/
│   │   ├── Http/Controllers/    # endpoints HTTP
│   │   ├── Http/Requests/       # validação dos dados
│   │   ├── Http/Middleware/     # autenticação por cookie
│   │   ├── Models/              # entidades Eloquent
│   │   └── Services/            # regras de aplicação
│   ├── database/migrations/
│   ├── routes/api.php
│   └── tests/
└── ui/cs_storage/
    ├── src/app/components/
    ├── src/app/pages/
    ├── src/app/services/
    ├── src/app/pipes/
    └── src/environments/
```

## Módulos da API

Todas as rotas abaixo são relativas a `/api`.

| Módulo | Operações |
|---|---|
| Usuários | registro, login e usuário autenticado |
| Caixa | consulta diária/mensal, criação, edição e exclusão |
| Categorias | listagem, busca, criação, edição e exclusão |
| Produtos | listagem, busca, criação e edição |
| Dívidas | listagem, totais, consulta, criação, edição e exclusão |
| Produtos em falta | listagem, consulta, marcação de compra e exclusão |
| Ordens de serviço | listagem, consulta, criação, edição e exclusão |
| Orçamentos | listagem, criação e consulta |
| Preferências | consulta e atualização |

## Pré-requisitos

Para executar sem Docker:

- PHP 8.2 ou superior.
- Composer.
- Node.js 20 ou superior.
- npm.
- PostgreSQL ou outra base suportada pelo Laravel.
- Extensões PHP necessárias para o driver escolhido, por exemplo `pdo_pgsql`.

Para executar com Docker:

- Docker.
- Docker Compose.

## Configuração local

### 1. Backend

```bash
cd backend/cs-storage-core
composer install
touch .env
php artisan key:generate
```

Configure no `.env` pelo menos:

```dotenv
APP_URL=http://localhost:8000
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=cs_storage_core
DB_USERNAME=<usuario>
DB_PASSWORD=<senha>
```

Crie o banco e execute as migrações:

```bash
php artisan migrate
```

Inicie o servidor Laravel:

```bash
php artisan serve --host=127.0.0.1 --port=8000
```

A API ficará disponível em `http://127.0.0.1:8000/api`.

### 2. Frontend

```bash
cd ui/cs_storage
npm install
npm start
```

O Angular ficará disponível em `http://localhost:4200`. O ambiente de desenvolvimento aponta para `http://localhost:8000/api`.

Para construir os arquivos de produção:

```bash
npm run build
```

Os artefatos serão gerados em `dist/cs_storage/browser`.

## Docker Compose

O repositório inclui uma configuração composta por Angular, PHP-FPM e Nginx:

- Angular: porta `4200`.
- Laravel via Nginx: porta `8000`.
- PHP-FPM: porta interna `9000`.

```bash
docker compose up --build
```

A definição atual não inclui um serviço de PostgreSQL. Portanto, o banco externo ou o serviço adicionado ao Compose deve ser configurado no `.env` do Laravel. Os volumes e o diretório raiz usados pelo Compose também precisam estar alinhados à estrutura real do projeto antes de uma implantação reproduzível.

## Testes

### Backend

```bash
cd backend/cs-storage-core
php artisan test
```

Os testes PHP usam PHPUnit.

### Frontend

```bash
cd ui/cs_storage
npm test
```

Os testes Angular usam Jasmine e Karma.

## Fluxo de uma requisição

1. O usuário acessa uma página Angular.
2. Um service do Angular monta a requisição HTTP.
3. O interceptor adiciona `withCredentials` para enviar o cookie.
4. Nginx encaminha `/api/*` ao PHP-FPM.
5. O Laravel direciona a URL a uma rota em `routes/api.php`.
6. O middleware valida o token armazenado no cookie nas rotas privadas.
7. A form request valida o payload.
8. O controller chama o service correspondente.
9. O service usa os modelos Eloquent para consultar ou alterar o banco.
10. O Laravel devolve JSON ao frontend.

## Observações

- O projeto está em desenvolvimento e ainda possui configurações específicas para ambiente local.
- O cookie de autenticação usa `Secure`, `HttpOnly` e `SameSite=Lax`; HTTPS deve ser considerado em produção.
- O backend já possui migrations para evoluções do esquema ao longo do desenvolvimento.
- Variáveis, URLs e credenciais nunca devem ser commitadas em arquivos versionados.
