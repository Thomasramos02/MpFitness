# Arquitetura do MP Fitness

## Visão geral

O MP Fitness é organizado como um monorepo com dois aplicativos implantáveis de forma independente:

- `frontend`: aplicação Next.js responsável pela experiência da loja e do painel administrativo;
- `backend`: API Spring Boot responsável por regras de negócio, segurança e persistência.

```mermaid
flowchart LR
    U[Cliente / Administrador] --> F[Next.js]
    F -->|REST + JWT| B[Spring Boot]
    B --> DB[(PostgreSQL)]
    B --> C[Cloudinary]
    B --> MP[Mercado Pago]
    B --> SMTP[SMTP]
    B --> G[Google OAuth2]
```

## Fronteiras

### Frontend

- rotas e layouts: `frontend/src/app`;
- componentes reutilizáveis: `frontend/src/components`;
- estado compartilhado: `frontend/src/contexts`;
- acesso HTTP: `frontend/src/lib/api.ts`;
- casos de uso de integração: `frontend/src/services`.

Páginas não devem espalhar chamadas `fetch` nem normalização de payload. Essas responsabilidades ficam na camada de serviços.

### Backend

- entrada HTTP: `backend/src/main/java/com/example/MpFitness/Controllers`;
- casos de uso: `Services`;
- persistência: `Repositories`;
- modelo de domínio: `Model`;
- autenticação e autorização: `Security` e `Config`;
- contratos externos: `DTO`.

Controllers devem permanecer finos. Regras de estoque, pedidos, pagamentos e clientes pertencem aos serviços.

## Fluxos principais

### Autenticação

1. O cliente envia credenciais ao backend.
2. O backend autentica e emite JWT.
3. O frontend mantém a sessão e envia o token nas chamadas protegidas.
4. O middleware do frontend e o Spring Security protegem as áreas administrativas.

### Compra

1. Carrinho e estoque são validados pelo backend.
2. Um pedido é criado.
3. A preferência de pagamento é criada no Mercado Pago.
4. O webhook atualiza o estado do pagamento/pedido.
5. O cliente acompanha o pedido pelo frontend.

## Invariantes importantes

- preço, estoque e status do pedido são sempre validados no backend;
- segredos nunca são enviados ao bundle do frontend;
- webhooks de pagamento devem ser autenticados e idempotentes;
- CORS aceita somente origens explicitamente configuradas;
- arquivos de produto ficam em armazenamento externo, não no disco efêmero do serviço;
- alterações administrativas exigem usuário autenticado com papel `ADMIN`.

## Implantação

O `render.yaml` descreve dois serviços. Cada um usa seu próprio `rootDir`, mas ambos são construídos a partir do mesmo repositório. Variáveis marcadas como `sync: false` devem ser preenchidas diretamente no Render.
