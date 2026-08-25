# Como contribuir

## Fluxo recomendado

1. Crie uma branch a partir de `main`.
2. Faça uma alteração pequena e coesa.
3. Execute os testes dos dois módulos afetados.
4. Abra um Pull Request descrevendo problema, solução e evidências de validação.

## Branches

- `feature/nome-curto`
- `fix/nome-curto`
- `docs/nome-curto`
- `chore/nome-curto`

## Commits

Use Conventional Commits:

- `feat: adiciona rastreamento de pedido`
- `fix: corrige validação de estoque`
- `docs: atualiza instruções do Render`
- `test: cobre recuperação de senha`

## Qualidade mínima

```bash
cd backend && mvn verify
cd ../frontend && npm test -- --runInBand && npm run build
```

Não inclua arquivos `.env`, credenciais, tokens, dumps de banco, dados de clientes ou logs de produção.
