**[English](README.md) · [Português](README.pt-BR.md)**

<div align="center">

# MP Fitness

**E-commerce de produtos fitness com loja, checkout, pós-compra e gestão administrativa.**

[![CI](https://github.com/Thomasramos02/MpFitness/actions/workflows/ci.yml/badge.svg)](https://github.com/Thomasramos02/MpFitness/actions/workflows/ci.yml)
![Java](https://img.shields.io/badge/Java-23-ED8B00?logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.5-6DB33F?logo=springboot&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=111111)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16%2B-4169E1?logo=postgresql&logoColor=white)

[Aplicação](https://mpfitness-web-thomasramos02.onrender.com) · [API](https://mpfitnessback-1.onrender.com/actuator/health) · [Arquitetura](docs/ARCHITECTURE.md) · [Segurança](SECURITY.md)

</div>

## Sobre o projeto

O MP Fitness reúne a jornada de compra de uma loja fitness e a operação administrativa em uma única solução. O cliente pode explorar o catálogo, comparar e favoritar produtos, manter um carrinho, calcular frete, concluir pedidos e acompanhar o pós-compra. A equipe administra produtos, clientes, estoque, pedidos e indicadores de conversão.

Este repositório é o monorepo oficial: frontend e backend continuam isolados no build, mas compartilham versionamento, revisão, CI e infraestrutura.

## Funcionalidades

| Área | Recursos |
| --- | --- |
| Loja | catálogo, busca e filtros, detalhes de produto, ofertas, combos e guia de compra |
| Cliente | cadastro, login JWT, Google OAuth2, conta, wishlist, carrinho e recuperação de senha |
| Compra | frete, checkout, pedidos, integração com Mercado Pago e confirmação por e-mail |
| Pós-compra | histórico, detalhes, rastreamento, observações, cancelamento e recompra |
| Administração | produtos, estoque, clientes, pedidos, receita, recorrência, ruptura e abandono de checkout |
| Plataforma | PostgreSQL, Cloudinary, SMTP, health checks, testes automatizados e deploy no Render |

## Arquitetura

```mermaid
flowchart LR
    U[Cliente ou administrador] --> W[Next.js 16]
    W -->|REST / JWT| A[Spring Boot 3.5]
    A --> P[(PostgreSQL)]
    A --> C[Cloudinary]
    A --> M[Mercado Pago]
    A --> E[SMTP]
    A --> O[Google OAuth2]
```

```text
mpfitness/
├── frontend/             # Next.js, React, TypeScript e Tailwind CSS
├── backend/              # Spring Boot, Spring Security, JPA e integrações
├── docs/                 # decisões e visão arquitetural
├── .github/workflows/    # integração contínua
├── compose.yaml          # ambiente local completo
└── render.yaml           # infraestrutura como código no Render
```

Detalhes de responsabilidades, fluxos e invariantes estão em [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Tecnologias

| Camada | Tecnologias principais |
| --- | --- |
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS 4, Radix UI, Chart.js, Jest |
| Backend | Java 23, Spring Boot 3.5, Spring Security, Spring Data JPA, JWT, Maven |
| Dados | PostgreSQL; H2 somente nos testes |
| Integrações | Mercado Pago, Cloudinary, Google OAuth2 e SMTP |
| Infraestrutura | Docker, Docker Compose, Render Blueprint e GitHub Actions |

## Executar localmente

### Opção 1 — Docker Compose

Pré-requisitos: Docker Desktop com Compose v2.

```bash
git clone https://github.com/Thomasramos02/MpFitness.git
cd MpFitness
docker compose up --build
```

- Loja: `http://localhost:3000`
- API: `http://localhost:8080`
- Health check: `http://localhost:8080/actuator/health`

O Compose usa credenciais exclusivamente locais. Integrações externas permanecem desativadas até que suas variáveis sejam configuradas.

### Opção 2 — execução manual

Pré-requisitos: Java 23, Maven 3.9+, Node.js 22+ e PostgreSQL 16+.

```bash
# terminal 1
cd backend
cp .env.example .env
mvn spring-boot:run

# terminal 2
cd frontend
cp .env.example .env.local
npm ci
npm run dev
```

O Spring Boot não lê `.env` automaticamente. Exporte as variáveis do arquivo no seu shell ou configure-as na IDE antes de iniciar o backend.

## Configuração

Nenhum valor real deve ser versionado. Use [backend/.env.example](backend/.env.example) e [frontend/.env.example](frontend/.env.example) apenas como inventário.

### Backend

| Variável | Obrigatória | Finalidade |
| --- | :---: | --- |
| `SPRING_DATASOURCE_URL` | sim | conexão JDBC com PostgreSQL |
| `SPRING_DATASOURCE_USERNAME` | sim | usuário do banco |
| `SPRING_DATASOURCE_PASSWORD` | sim | senha do banco |
| `JWT_SECRET` | sim | assinatura dos tokens JWT |
| `FRONTEND_URL` | sim | redirecionamentos e origem principal |
| `CORS_ALLOWED_ORIGINS` | sim | origens adicionais separadas por vírgula |
| `CLOUDINARY_*` | não | armazenamento de imagens |
| `MERCADO_PAGO_*` | não | pagamento e validação de webhook |
| `SPRING_MAIL_*` | não | e-mails transacionais |
| `GOOGLE_CLIENT_*` | não | login social |
| `ADMIN_INITIAL_*` | não | bootstrap controlado da conta administrativa |

### Frontend

| Variável | Obrigatória | Finalidade |
| --- | :---: | --- |
| `NEXT_PUBLIC_API_URL` | sim | URL pública da API |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | não | nome público do Cloudinary |
| `KEEP_ALIVE_API_KEY` | não | proteção da rota interna de keep-alive |

> Tudo que começa com `NEXT_PUBLIC_` é visível no navegador e nunca pode conter segredo.

## Testes e qualidade

```bash
cd backend
mvn verify

cd ../frontend
npm test -- --runInBand
npm run build
```

O workflow [CI](.github/workflows/ci.yml) repete essas validações em pushes e Pull Requests para `main`.

## Deploy no Render

O [render.yaml](render.yaml) descreve dois serviços do mesmo repositório:

- `backend/`: Web Service Docker com health check em `/actuator/health`;
- `frontend/`: Web Service Node com `npm ci`, `next build` e `next start`.

Variáveis sensíveis usam `sync: false` ou geração automática. Preencha valores reais somente no painel **Environment** do Render. Após o deploy:

1. confirme as URLs do frontend e backend;
2. atualize `FRONTEND_URL`, `FRONTEND_RESET_PASSWORD_URL` e `CORS_ALLOWED_ORIGINS`;
3. configure o callback OAuth2 no Google;
4. configure a URL de webhook no Mercado Pago;
5. valide `/actuator/health`, login, catálogo, carrinho e checkout.

## Roadmap

- [ ] concluir login social de ponta a ponta;
- [ ] ampliar testes dos fluxos críticos de compra e administração;
- [ ] finalizar rastreamento, suporte e preferências de entrega;
- [ ] revisar textos institucionais e o formulário de contato;
- [ ] fortalecer idempotência e testes do webhook do Mercado Pago;
- [ ] executar revisão de segurança e acessibilidade antes do lançamento.

## Segurança

Consulte [SECURITY.md](SECURITY.md). Não abra issues públicas com tokens, credenciais, dados de clientes ou detalhes exploráveis. Arquivos `.env` são ignorados em todos os níveis do monorepo.

## Contribuição e Gitflow

O fluxo recomendado usa branches `feature/*`, `fix/*`, Pull Requests revisados e Conventional Commits. Consulte [CONTRIBUTING.md](CONTRIBUTING.md).

## Licença

Nenhuma licença open source foi concedida. O código está publicamente visível para avaliação e colaboração autorizada; todos os demais direitos permanecem reservados ao autor.

## Autor

Desenvolvido por [Thomas Ramos](https://github.com/Thomasramos02).
