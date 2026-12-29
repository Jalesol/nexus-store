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
  status?: string
  environment?: string
  simulated?: boolean
  message?: string
  error?: string
  [key: string]: unknown
}

export function getJsfConfig(): JsfConfig {
  const rawBase =
    import.meta.env.VITE_JSF_API_BASE_URL?.trim() ||
    'https://www.juntosefaz.com.br/gateway'

  return {
    baseUrl: rawBase.replace(/\/+$/, ''),
    envToken: (import.meta.env.VITE_JSF_STAGING_TOKEN ?? '').trim(),
  }
}

function mapStatus(rawStatus: string | undefined): PaymentResult['status'] {
  const status = (rawStatus ?? '').toLowerCase()
  if (['paid', 'approved', 'succeeded', 'success', 'completed'].includes(status)) {
    return 'success'
  }
  if (['cancelled', 'canceled', 'refunded'].includes(status)) {
    return 'cancelled'
  }
  if (['failed', 'error', 'declined', 'rejected'].includes(status)) {
    return 'error'
  }
  return 'initiated'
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
  const maskedCpf = `${onlyDigits(customer.cpf).slice(0, 3)}.***.***-${onlyDigits(customer.cpf).slice(-2)}`

  const simulatedPayload = {
    id: fakeId,
    amount,
    currency: 'BRL',
    method: customer.paymentMethod,
    status:
      scenario === 'success'
        ? 'approved'
        : scenario === 'cancelled'
          ? 'cancelled'
          : scenario === 'error'
            ? 'failed'
            : 'pending',
    environment: 'staging',
    simulated: true,
    mock_local: true,
  }

  const map: Record<MockScenario, PaymentResult> = {
    initiated: {
      status: 'initiated',
      isMock: true,
      transactionRef: fakeId,
      title: 'Pagamento iniciado (mock local)',
      message: `Pedido de ${quantity}x ${product.name} (${color}) via ${customer.paymentMethod.toUpperCase()} registrado apenas localmente. Informe um Bearer token de staging para chamar POST /api/v1/payments na API real.`,
      rawDetails: JSON.stringify(simulatedPayload, null, 2),
    },
    success: {
      status: 'success',
      isMock: true,
      transactionRef: fakeId,
      title: 'Retorno de sucesso (simulação)',
      message: `Demonstração visual de aprovação para ${customer.fullName} (CPF ${maskedCpf}). Não representa uma aprovação real da gateway.`,
      rawDetails: JSON.stringify(simulatedPayload, null, 2),
    },
    cancelled: {
      status: 'cancelled',
      isMock: true,
      transactionRef: fakeId,
      title: 'Pagamento cancelado (simulação)',
      message:
        'A operação foi interrompida antes da confirmação. Nenhuma cobrança foi realizada.',
      rawDetails: JSON.stringify(simulatedPayload, null, 2),
    },
    error: {
      status: 'error',
      isMock: true,
      transactionRef: fakeId,
      title: 'Falha no pagamento (simulação)',
      message:
        'Não foi possível concluir a solicitação. Revise seus dados ou tente novamente.',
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

  // Sem token de staging, roda o mock local claramente identificado
  // (nunca expomos tokens privados no repositório nem no navegador).
  if (!activeToken) {
    await new Promise((resolve) => setTimeout(resolve, 800))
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
    method: params.customer.paymentMethod,
  }

  const endpoint = `${baseUrl}/api/v1/payments`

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
        title: `Erro ${response.status} na Juntos Se Faz`,
        message:
          data.message ||
          data.error ||
          'A API recusou a requisição. Verifique seu token de staging, a URL base e o método enviado.',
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
      title: titles[mappedStatus],
      message: data.simulated
        ? 'Resposta recebida do ambiente STAGING da Juntos Se Faz (operação simulada, sem dinheiro real).'
        : 'Resposta recebida da API Juntos Se Faz Staging.',
      rawDetails: JSON.stringify(data, null, 2),
    }
  } catch (error) {
    const isNetworkOrCors = error instanceof TypeError
    return {
      status: 'error',
      isMock: false,
      title: isNetworkOrCors
        ? 'Bloqueio de rede ou CORS'
        : 'Erro inesperado na integração',
      message: isNetworkOrCors
        ? `O navegador não conseguiu concluir o POST para ${endpoint}. Em APIs REST com Bearer token, isso costuma acontecer por política de CORS ou exigência server-side.`
        : error instanceof Error
          ? error.message
          : 'Erro desconhecido.',
    }
  }
}