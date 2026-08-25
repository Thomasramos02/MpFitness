# Política de segurança

## Versões suportadas

O projeto está em desenvolvimento ativo. Correções de segurança são aplicadas somente à versão presente na branch `main`.

## Como reportar uma vulnerabilidade

Não publique credenciais, dados pessoais, detalhes de exploração ou provas de conceito em issues públicas.

Use o recurso **Report a vulnerability** da aba **Security** do repositório. Inclua:

- componente afetado (`frontend`, `backend` ou infraestrutura);
- impacto observado;
- passos mínimos para reprodução;
- sugestão de correção, se houver.

## Segredos

- Segredos de produção pertencem exclusivamente ao painel do provedor de hospedagem.
- Arquivos `.env` nunca devem ser versionados.
- Variáveis com prefixo `NEXT_PUBLIC_` são incorporadas ao bundle do navegador e não podem conter segredos.
- Qualquer credencial exposta deve ser revogada e substituída; removê-la do commit mais recente não basta.
