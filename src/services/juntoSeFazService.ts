import type {
  CheckoutCustomer,
  MockScenario,
  PaymentResult,
  Product,
} from '../types/payment'
import { onlyDigits } from '../utils/masks'

export interface JsfConfig {
  baseUrl: string
  envToken: string
}

interface JsfPaymentResponse {
  id?: string
  type?: string
  status?: string
  environment?: string
  simulated?: boolean
  created_at?: string
  pix_code?: string
  error?: string
  message?: string
  [key: string]: unknown
}

export function getJsfConfig(): JsfConfig {
  const rawBase =
    import.meta.env.VITE_JSF_API_BASE_URL?.trim() ||
    'https://www.juntosefaz.com.br/gateway/api/v1'

  // Garante compatibilidade caso alguém informe apenas .../gateway sem /api/v1
  const normalized = rawBase.replace(/\/+$/, '')
  const baseUrl = normalized.endsWith('/api/v1')
    ? normalized
    : `${normalized}/api/v1`

  return {
    baseUrl,
    envToken: (import.meta.env.VITE_JSF_STAGING_TOKEN ?? '').trim(),
  }
}

function mapStatus(rawStatus: string | undefined): PaymentResult['status'] {
  const status = (rawStatus ?? '').toLowerCase()
  if (status === 'approved') return 'success'
  if (status === 'cancelled' || status === 'canceled') return 'cancelled'
  if (status === 'declined' || status === 'failed') return 'error'
  return 'initiated'
}

function getHttpErrorMessage(status: number, data: JsfPaymentResponse): string {
  if (status === 401) return 'Token ausente ou inválido (HTTP 401).'
  if (status === 400) return 'JSON inválido enviado na requisição (HTTP 400).'
  if (status === 404) return 'Rota não encontrada na API (HTTP 404).'
  if (status === 413) return 'Corpo da requisição excede 32 KB (HTTP 413).'
  if (status === 422) return 'Valor inválido — amount deve ser positivo (HTTP 422).'
  if (status === 429) return 'Limite de 120 requisições/minuto excedido (HTTP 429).'
  if (status === 503) return 'Token do servidor não configurado (HTTP 503).'
  return data.message || data.error || `Erro inesperado na API (HTTP ${status}).`
}

function buildMockResult(
  scenario: MockScenario,
  product: Product,
  quantity: number,
  color: string,
  customer: CheckoutCustomer,
): PaymentResult {
  const amount = Number((product.price * quantity).toFixed(2))
  const fakeId = `payments_mock_${Date.now().toString(16)}`
  const reference = `nexus-${product.id}-${Date.now().toString(36)}`
  const maskedCpf = `${onlyDigits(customer.cpf).slice(0, 3)}.***.***-${onlyDigits(customer.cpf).slice(-2)}`
  const pixCode =
    customer.paymentMethod === 'pix'
      ? `SIMULATED_PIX_NOT_PAYABLE_${fakeId}`
      : undefined

  const apiStatus =
    scenario === 'success'
      ? 'approved'
      : scenario === 'cancelled'
        ? 'cancelled'
        : scenario === 'error'
          ? 'failed'
          : 'pending'

  const simulatedPayload = {
    amount,
    currency: 'BRL',
    reference,
    method: customer.paymentMethod,
    description: `${quantity}x ${product.name} (${color})`,
    quantity,
    id: fakeId,
    type: 'payments',
    status: apiStatus,
    environment: 'staging',
    simulated: true,
    mock_local: true,
    created_at: new Date().toISOString(),
    ...(pixCode ? { pix_code: pixCode } : {}),
  }

  const map: Record<MockScenario, PaymentResult> = {
    initiated: {
      status: 'initiated',
      isMock: true,
      transactionRef: fakeId,
      pixCode,
      title: 'Pagamento iniciado (mock local)',
      message: `Pedido de ${quantity}x ${product.name} (${color}) preparado conforme o contrato POST /api/v1/payments. Em navegador, a API staging da Juntos Se Faz bloqueia CORS (exige chamada server-side).`,
      rawDetails: JSON.stringify(simulatedPayload, null, 2),
    },
    success: {
      status: 'success',
      isMock: true,
      transactionRef: fakeId,
      pixCode,
      title: 'Retorno de sucesso (simulação visual)',
      message: `Exemplo visual do status "approved" para ${customer.fullName} (CPF ${maskedCpf}). Não representa uma aprovação real.`,
      rawDetails: JSON.stringify(simulatedPayload, null, 2),
    },
    cancelled: {
      status: 'cancelled',
      isMock: true,
      transactionRef: fakeId,
      title: 'Pagamento cancelado (simulação visual)',
      message:
        'Exemplo visual de cancelamento. Nenhuma cobrança real foi efetuada.',
      rawDetails: JSON.stringify(simulatedPayload, null, 2),
    },
    error: {
      status: 'error',
      isMock: true,
      transactionRef: fakeId,
      title: 'Falha no pagamento (simulação visual)',
      message:
        'Exemplo visual dos retornos "declined"/"failed" ou erro HTTP da API.',
      rawDetails: JSON.stringify(simulatedPayload, null, 2),
    },
  }

  return map[scenario]
}

export async function createJsfPayment(params: {
  product: Product
  quantity: number
  color: string
  customer: CheckoutCustomer
  runtimeToken?: string
  mockScenario: MockScenario
}): Promise<PaymentResult> {
  const { baseUrl, envToken } = getJsfConfig()
  const activeToken = (params.runtimeToken ?? '').trim() || envToken

  // Sem Bearer token de staging, roda o mock local seguindo o contrato oficial
  if (!activeToken) {
    await new Promise((resolve) => setTimeout(resolve, 750))
    return buildMockResult(
      params.mockScenario,
      params.product,
      params.quantity,
      params.color,
      params.customer,
    )
  }

  const amount = Number((params.product.price * params.quantity).toFixed(2))
  const payload = {
    amount,
    currency: 'BRL',
    reference: `nexus-${params.product.id}-${Date.now().toString(36)}`,
    method: params.customer.paymentMethod,
    description: `${params.quantity}x ${params.product.name} (${params.color})`,
    name: params.customer.fullName,
    email: params.customer.email,
    quantity: params.quantity,
  }

  const endpoint = `${baseUrl}/payments`

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${activeToken}`,
      },
      body: JSON.stringify(payload),
    })

    const data = (await response.json().catch(() => ({}))) as JsfPaymentResponse

    if (!response.ok) {
      return {
        status: 'error',
        isMock: false,
        title: `Erro HTTP ${response.status} na Juntos Se Faz`,
        message: getHttpErrorMessage(response.status, data),
        rawDetails: JSON.stringify(data, null, 2),
      }
    }

    const mappedStatus = mapStatus(data.status)
    const titles: Record<PaymentResult['status'], string> = {
      initiated: 'Pagamento criado em staging',
      success: 'Pagamento aprovado em staging',
      cancelled: 'Pagamento cancelado em staging',
      error: 'Pagamento recusado em staging',
    }

    return {
      status: mappedStatus,
      isMock: false,
      transactionRef: data.id,
      pixCode: typeof data.pix_code === 'string' ? data.pix_code : undefined,
      title: titles[mappedStatus],
      message: 'Resposta recebida do ambiente STAGING da Juntos Se Faz (simulado, sem dinheiro real).',
      rawDetails: JSON.stringify(data, null, 2),
    }
  } catch (error) {
    const isNetworkOrCors = error instanceof TypeError
    return {
      status: 'error',
      isMock: false,
      title: isNetworkOrCors
        ? 'Bloqueio de CORS (limitação server-side)'
        : 'Erro inesperado na integração',
      message: isNetworkOrCors
        ? `A API (${endpoint}) não retornou o cabeçalho Access-Control-Allow-Origin para o navegador. Por isso, a chamada autenticada com Bearer token precisa ser feita em back-end/cURL. Para testar os estados na interface, deixe o campo de token vazio.`
        : error instanceof Error
          ? error.message
          : 'Erro desconhecido.',
    }
  }
}