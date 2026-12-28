# FSW Donalds

[![Telas do FSW Donalds](https://raw.githubusercontent.com/gleiberfelipe/gleiberfelipe/main/img/fsw-donalds.jpg)](https://gleiberfelipe.github.io/portfolio/#/site/fsw-donalds)

Autoatendimento de lanchonete: o cliente escolhe se come no local ou leva, tira ingredientes, monta a sacola, paga e acompanha o pedido pela senha.

Parte do projeto da Full Stack Week, do Full Stack Club. A loja se chama FSW Burger e usa fotos próprias, porque o site é público.

**[Abrir a demonstração](https://gleiberfelipe.github.io/portfolio/#/site/fsw-donalds)**, que roda no navegador com pagamento simulado. Este repositório é a versão com servidor, banco e pagamentos.

**Tecnologias:** Next.js, React, TypeScript, PostgreSQL, Stripe Checkout e Mercado Pago Checkout Pro.

## Como funciona

- O cardápio e os pedidos ficam no banco. O preço é sempre calculado no servidor.
- Não há login. Cada navegador recebe um código aleatório em um cookie e só vê os próprios pedidos. Nenhum CPF é pedido, e os pedidos são apagados depois de 30 dias.
- O pedido só é marcado como pago depois que o Stripe ou o Mercado Pago confirma a situação e o valor, pelo webhook assinado ou por consulta à API na volta do cliente.
- Os pagamentos são **só de teste**. O app recusa chaves de produção do Stripe e contas do Mercado Pago que não sejam de teste.
- O andamento na cozinha é simulado pelo tempo desde o pagamento.

## Rodar

```bash
npm install
cp .env.example .env.local   # preencha DATABASE_URL e as chaves de teste
set -a; . ./.env.local; set +a
npm run banco                # cria as tabelas e o cardápio, no schema donalds
npm run dev
npm test
```

O `npm run build` também atualiza as tabelas e o cardápio antes de compilar.

## Webhooks

São opcionais, porque o pagamento também é conferido quando o cliente volta ao site.

| Meio | Endereço | Evento | Variável |
| --- | --- | --- | --- |
| Stripe | `/api/webhooks/stripe` | `checkout.session.completed` | `STRIPE_WEBHOOK_SECRET` |
| Mercado Pago | `/api/webhooks/mercadopago` | Pagamentos | `MP_WEBHOOK_SECRET` |
