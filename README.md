# Família Educa — MVP

SaaS de consulta paga (R$ 3,00) que gera orientação pedagógica para pais de
adolescentes, fundamentada em especialistas reconhecidos (ver
`lib/especialistas-por-categoria.json`), com pagamento via Mercado Pago e
geração de resposta via API da Anthropic.

## Estrutura do projeto

```
app/
  page.tsx                         → Tela 1: Landing page
  cadastro/page.tsx                → Tela 2: Cadastro
  login/page.tsx                   → Tela de login
  painel/
    layout.tsx, nav-topo.tsx       → Layout protegido + navegação
    page.tsx                       → Tela 3: Descrever situação + pagar
    aguardando/[id]/page.tsx       → Tela 4: Aguardando processamento
    resposta/[id]/page.tsx         → Tela 5: Resposta formatada
    historico/page.tsx             → Tela 6: Histórico
  api/
    auth/[...nextauth]/route.ts    → NextAuth
    auth/register/route.ts         → Cadastro de usuário
    perguntas/route.ts              → Cria pergunta + preferência de pagamento
    perguntas/[id]/route.ts         → Consulta status/resultado de uma pergunta
    perguntas/historico/route.ts    → Lista perguntas do usuário
    webhooks/mercadopago/route.ts   → Recebe confirmação de pagamento
    health/route.ts                 → Keep-alive (usado pelo cron job no cPanel)

lib/
  prisma.ts                         → Cliente Prisma singleton
  auth.ts                            → Configuração do NextAuth
  mercadopago.ts                     → Cliente Mercado Pago
  especialistas-por-categoria.json   → Base de especialistas por categoria
  especialistas.ts                   → Funções de acesso a essa base
  categorizar.ts                     → 1º call à Anthropic: categoriza a situação
  gerarResposta.ts                   → 2º call à Anthropic: gera e grava a resposta

prisma/schema.prisma                 → Schema do banco (MySQL)
middleware.ts                        → Protege as rotas /painel
```

## Setup local (antes de subir para a HostGator)

```bash
npm install
cp .env.example .env      # preencha com suas credenciais reais
npx prisma generate
npx prisma db push        # cria as tabelas no banco a partir do schema.prisma
npm run dev                # testa em http://localhost:3000
```

Use as credenciais de **teste (sandbox)** do Mercado Pago primeiro. Só troque
para produção depois de validar o ciclo completo: pergunta → pagamento →
webhook → resposta gravada.

## Variáveis de ambiente (`.env`)

Veja `.env.example` — todas são obrigatórias:
- `DATABASE_URL`: string de conexão MySQL
- `ANTHROPIC_API_KEY`
- `MERCADOPAGO_ACCESS_TOKEN` e `MERCADOPAGO_PUBLIC_KEY`
- `NEXTAUTH_SECRET` (gere com `openssl rand -base64 32`)
- `NEXTAUTH_URL` (URL pública do seu domínio, sem barra no final)
- `PRECO_CONSULTA` (padrão: 3.00)

## Deploy na HostGator

Siga o `GUIA-HOSTGATOR.md` (arquivo separado, já entregue anteriormente) para
os passos de cPanel, Node.js Selector, build standalone e cron job de
keep-alive. Resumo do que muda em relação a rodar localmente:

1. Rode `npm run build` **localmente** (gera `.next/standalone`)
2. Suba `.next/standalone`, `.next/static` e `public/` para o servidor
3. Configure a aplicação no "Setup Node.js App" do cPanel, apontando o
   **Application startup file** para `server.js`
4. Adicione as variáveis de ambiente na própria tela do Node.js Selector
5. Rode `npx prisma generate` e `npx prisma db push` **no ambiente do servidor**
   (via terminal do cPanel, se disponível) — não só localmente, porque o
   Prisma Client gerado precisa bater com o binário do servidor
6. Configure o cron job de keep-alive apontando para `/api/health`

### Sobre o Prisma no ambiente da HostGator

Adicionei múltiplos `binaryTargets` no `schema.prisma` para aumentar a chance
de compatibilidade, mas ambientes de hospedagem compartilhada variam. Se o
Prisma Client der erro de engine incompatível no servidor, a alternativa mais
robusta é trocar a camada de banco por `mysql2` com queries diretas (o
`schema-mysql.sql` já entregue serve exatamente para esse caminho alternativo,
sem depender de binários nativos).

## Fluxo de pagamento (resumo)

1. Usuário descreve a situação em `/painel` → `POST /api/perguntas`
2. Backend cria a pergunta (`status: pendente`) e a preferência no Mercado Pago
3. Usuário é redirecionado ao checkout (Pix, cartão ou boleto)
4. Mercado Pago aprova e chama `POST /api/webhooks/mercadopago`
5. Webhook confirma o pagamento, marca `status: pago`, e dispara
   `gerarEGravarResposta` (categoriza → monta prompt com especialistas →
   gera resposta → grava `status: respondido`)
6. Tela `/painel/aguardando/[id]` faz polling a cada 3s até `respondido`,
   então redireciona para `/painel/resposta/[id]`

## O que ainda falta para produção real

- Página de recuperação de senha
- Reenvio de e-mail de confirmação de cadastro
- Painel administrativo simples para ver erros/perguntas travadas
- Testes automatizados do webhook (idempotência já está tratada, mas vale
  testar cenários de retry do Mercado Pago)
- Rate limiting na criação de perguntas (evitar abuso)
