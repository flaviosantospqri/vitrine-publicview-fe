# Vitrine para padarias

Frontend compartilhado com a vitrine pública (`/:slug`), a área restrita da padaria (`/:slug/admin`) e o aceite de convites (`/convite?token=...`). O tenant e suas permissões são conferidos pelo backend em cada chamada.

## Conectado à API

- Vitrines públicas são carregadas por slug pela API central.
- A área restrita autentica por sessão HttpOnly e só abre quando o usuário tem membership ativa daquela padaria.
- Responsáveis podem aceitar convite e ativar a conta com uma senha própria.
- Produtos e configurações (horários, entrega, WhatsApp, cor principal e banner) são salvos com `tenantId` no backend.
- Visita à vitrine, abertura de produto e adição à sacola enviam eventos de uso por tenant.
- Pedidos são encaminhados pelo WhatsApp configurado pela padaria; a aplicação não processa pagamentos.

As imagens de produtos e do banner usam URLs públicas. O frontend não carrega binários para o banco. A integração de upload/armazenamento de mídia pode ser adicionada quando um serviço de arquivos for escolhido.

## Variáveis

Crie `.env.local` usando este exemplo:

```env
VITE_API_URL=https://vitrine-fllatech-backend.onrender.com
```

No Vercel, defina `VITE_API_URL` com a URL base da API. No Render, inclua a origem pública deste frontend em `FRONTEND_ORIGINS` e configure `STOREFRONT_URL` para gerar convites que abram neste domínio. A API aceita cookie HttpOnly com credenciais de origem permitida.

## Desenvolvimento

Requer Node.js 22+ e pnpm.

```sh
pnpm install
pnpm dev
pnpm exec tsc --noEmit
pnpm build
```

O slug `padaria-modelo` continua disponível como demonstração local quando a API não possui esse tenant. Esse fallback ocorre apenas em desenvolvimento. Em produção, uma vitrine sem cadastro mostra indisponibilidade.

## Repositórios relacionados

- API NestJS: `vitrine-fllatech-backend`
- Back-office: `vitrine-backoffice-fe`
