# NEXUS Store — Checkout Front-end

Aplicação front-end de loja virtual e checkout desenvolvida por **Lucas Jales** para o desafio técnico de **Desenvolvedor Front-end Júnior**.

## 1. Objetivo
Apresentar o produto **Nexus Headphone Pro**, permitir selecionar cor e quantidade, validar os dados do comprador e demonstrar o fluxo completo de pagamento com estados visuais claros (carregando, pagamento iniciado, sucesso, cancelamento e falha) — **exclusivamente no front-end, sem back-end próprio**.

## 2. Tecnologias e arquitetura
- **React 19 + TypeScript + Vite**
- **Tailwind CSS v4** (layout responsivo para mobile e desktop)
- **React Router DOM v7** (rotas `/` e `/checkout`)
- **React Hook Form + Zod v4** (validação de formulário com `useWatch` e mensagens acessíveis)
- **Lucide React** (ícones)

```text
src/
├── components/
│   ├── Header/Header.tsx               # Navegação responsiva e contador da sacola
│   └── PaymentStatus/PaymentStatus.tsx # Modal acessível com todos os estados + Pix simulado
├── data/product.ts                     # Dados do produto e formatação em BRL
├── pages/
│   ├── Home/Home.tsx                   # Vitrine do Nexus Headphone Pro
│   └── Checkout/Checkout.tsx           # Resumo do pedido + formulário validado
├── services/juntoSeFazService.ts       # Integração REST Juntos Se Faz Staging + mock explícito
├── types/payment.ts                    # Tipagens TypeScript do domínio
└── utils/masks.ts                      # Máscaras e validação matemática de CPF
```

## 3. Como executar localmente
```bash
npm install
cp .env.example .env
npm run dev
```
Acesse `http://localhost:5173`.

Para validar lint e build de produção:
```bash
npm run lint
npm run build
```

## 4. Variáveis de ambiente (`.env.example`)
O repositório inclui apenas o modelo `.env.example`, sem segredos:
- `VITE_JSF_API_BASE_URL`: URL base da API (`https://www.juntosefaz.com.br/gateway/api/v1`).
- `VITE_JSF_STAGING_TOKEN`: Bearer token de staging (opcional e **apenas local** — nunca commitar).

> O arquivo `.env` está listado no `.gitignore`. Nenhum token privado é salvo no código-fonte ou no navegador (`localStorage`/`sessionStorage`).

## 5. Gateway escolhida e limitação server-side (CORS + Bearer Token)
- **Gateway:** Juntos Se Faz — API REST Staging (`https://www.juntosefaz.com.br/gateway/api/v1`)
- **Endpoint principal:** `POST /payments` com `Authorization: Bearer SEU_TOKEN` e `Content-Type: application/json`
- **Limitação encontrada no navegador:**
  1. A API exige um **Bearer token privado**, que não deve ser exposto em código client-side público.
  2. Ao disparar o `POST` direto de `http://localhost:5173` para `https://www.juntosefaz.com.br/gateway/api/v1/payments`, o navegador bloqueia a requisição no preflight `OPTIONS` por **política de CORS** (`No 'Access-Control-Allow-Origin' header is present on the requested resource`).
- **Como o projeto trata essa limitação (conforme o item 4 do desafio):**
  - **Não** foi desenvolvido back-end nem usado proxy para contornar CORS.
  - O serviço `src/services/juntoSeFazService.ts` implementa o contrato oficial da API (payload `amount`, `currency`, `reference`, `method`, `description`, `name`, `email`, `quantity`), trata os códigos `HTTP 400`, `401`, `404`, `413`, `422`, `429`, `500`, `503` e identifica bloqueios de CORS com mensagem clara.
  - Quando nenhum token é informado, a aplicação executa um **Modo Demonstração (Mock local)**, explicitamente identificado na interface com o selo *"Simulação — não é aprovação real"*, reproduzindo o formato da resposta oficial (incluindo `pix_code` simulado não pagável: `SIMULATED_PIX_NOT_PAYABLE_...`).

### Como testar o endpoint real via cURL (opcional)
```bash
curl -X POST 'https://www.juntosefaz.com.br/gateway/api/v1/payments' \
  -H 'Authorization: Bearer SEU_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{"amount":299.9,"currency":"BRL","reference":"nexus-test-1","method":"pix"}'
```

## 6. Banco de dados, Swagger UI e API hospedada
Não aplicáveis: por se tratar de um desafio exclusivamente **front-end**, não foi desenvolvido back-end, banco de dados nem API própria.

## 7. Testes
Os fluxos foram validados manualmente em desktop e mobile (navegação Home → Checkout, seleção de cor/quantidade, validação de campos obrigatórios/CPF, modal acessível com fechamento via `Escape`, cópia do código Pix simulado e todos os estados de retorno), além de validação estática com `npm run lint` e build de produção com `npm run build`.

## 8. Uso de inteligência artificial
- **Ferramenta utilizada:** assistente de IA como apoio ao desenvolvimento.
- **Etapas apoiadas:** estruturação do checkout, validação com React Hook Form + Zod, criação do modal de status acessível, implementação do serviço de integração `juntoSeFazService.ts`, diagnóstico do erro de CORS e revisão da documentação (`README.md`).
- **Revisão e validação:** todo o código foi revisado, integrado manualmente no projeto `nexus-store`, testado no navegador e validado com `npm run lint` (0 erros e 0 warnings) e `npm run build`, além da verificação do bloqueio de CORS no DevTools.

## 9. Autor
**Lucas Jales**  
GitHub: [@Jalesol](https://github.com/Jalesol)  
Repositório: [https://github.com/Jalesol/nexus-store](https://github.com/Jalesol/nexus-store)