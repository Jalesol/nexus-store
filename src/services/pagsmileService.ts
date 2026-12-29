import type {
  CheckoutCustomer,
  MockScenario,
  PaymentResult,
  Product,
} from '../types/payment'
import { onlyDigits } from '../utils/masks'

interface PagsmileClientInstance {
  createOrder: () => Promise<Record<string, unknown>>
}

interface PagsmileGlobal {
  setPublishableKey: (config: {
    app_id: string
    public_key: string
    env: 'sandbox' | 'prod'
    prepay_id: string
  }) => Promise<PagsmileClientInstance>
}

declare global {
  interface Window {
    Pagsmile?: PagsmileGlobal
  }
}

const PAGSMILE_SDK_URL = 'https://res.pagsmile.com/lib/js/pagsmile.min.js'

export function getPagsmileConfig() {
 const env: 'sandbox' | 'prod' =
  import.meta.env.VITE_PAGSMILE_ENV === 'prod' ? 'prod' : 'sandbox'
  const appId = (import.meta.env.VITE_PAGSMILE_APP_ID ?? '').trim()
  const publicKey = (import.meta.env.VITE_PAGSMILE_PUBLIC_KEY ?? '').trim()
  const prepayId = (import.meta.env.VITE_PAGSMILE_PREPAY_ID ?? '').trim()

  return {
    env,
    appId,
    publicKey,
    prepayId,
    isConfigured: Boolean(appId && publicKey && prepayId),
  }
}

let sdkPromise: Promise<void> | null = null

function loadPagsmileSdk(): Promise<void> {
  if (window.Pagsmile) return Promise.resolve()
  if (sdkPromise) return sdkPromise

  sdkPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = PAGSMILE_SDK_URL
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => {
      sdkPromise = null
      reject(new Error('Falha ao carregar o SDK oficial da Pagsmile.'))
    }
    document.head.appendChild(script)
  })

  return sdkPromise
}

function buildMockResult(
  scenario: MockScenario,
  product: Product,
  quantity: number,
  color: string,
  customer: CheckoutCustomer,
): PaymentResult {
  const ref = `MOCK-${Date.now().toString(36).toUpperCase()}`
  const maskedCpf = `${onlyDigits(customer.cpf).slice(0, 3)}.***.***-${onlyDigits(customer.cpf).slice(-2)}`

  const results: Record<MockScenario, PaymentResult> = {
    initiated: {
      status: 'initiated',
      isMock: true,
      transactionRef: ref,
      title: 'Pagamento iniciado (simulação)',
      message: `Fluxo de ${customer.paymentMethod.toUpperCase()} iniciado para ${quantity}x ${product.name} (${color}). Em produção, a Pagsmile exibiria o checkout usando um prepay_id gerado no back-end.`,
    },
    success: {
      status: 'success',
      isMock: true,
      transactionRef: ref,
      title: 'Sucesso visual (simulação)',
      message: `Estado de confirmação exibido para ${customer.fullName} (CPF ${maskedCpf}). Não representa uma aprovação financeira real.`,
    },
    cancelled: {
      status: 'cancelled',
      isMock: true,
      transactionRef: ref,
      title: 'Pagamento cancelado (simulação)',
      message:
        'A transação foi interrompida antes da conclusão. Nenhuma cobrança foi realizada.',
    },
    error: {
      status: 'error',
      isMock: true,
      transactionRef: ref,
      title: 'Falha ao iniciar pagamento (simulação)',
      message:
        'Não foi possível processar a solicitação com a gateway. Revise os dados e tente novamente.',
    },
  }

  return results[scenario]
}

export async function startPagsmilePayment(params: {
  product: Product
  quantity: number
  color: string
  customer: CheckoutCustomer
  mockScenario: MockScenario
}): Promise<PaymentResult> {
  const config = getPagsmileConfig()

  // POST /trade/create exige security_key no servidor.
  // Sem prepay_id/chaves públicas no .env, usamos explicitamente o modo demonstração.
  if (!config.isConfigured) {
    await new Promise((resolve) => setTimeout(resolve, 900))
    return buildMockResult(
      params.mockScenario,
      params.product,
      params.quantity,
      params.color,
      params.customer,
    )
  }

  try {
    await loadPagsmileSdk()

    if (!window.Pagsmile?.setPublishableKey) {
      throw new Error('SDK da Pagsmile carregado sem o método setPublishableKey.')
    }

    const client = await window.Pagsmile.setPublishableKey({
      app_id: config.appId,
      public_key: config.publicKey,
      env: config.env,
      prepay_id: config.prepayId,
    })

    const response = await client.createOrder()
    const statusRaw = String(response?.status ?? response?.trade_status ?? '').toUpperCase()

    if (statusRaw.includes('SUCCESS') || statusRaw.includes('PAID')) {
      return {
        status: 'success',
        isMock: false,
        title: 'Pagamento confirmado (Sandbox)',
        message: 'Retorno de confirmação recebido pelo SDK da Pagsmile.',
        rawDetails: JSON.stringify(response, null, 2),
      }
    }

    if (statusRaw.includes('CANCEL')) {
      return {
        status: 'cancelled',
        isMock: false,
        title: 'Pagamento cancelado',
        message: 'O fluxo foi cancelado na interface da Pagsmile.',
        rawDetails: JSON.stringify(response, null, 2),
      }
    }

    return {
      status: 'initiated',
      isMock: false,
      title: 'Pagamento iniciado via Pagsmile SDK',
      message: 'A ordem foi iniciada no ambiente sandbox da Pagsmile.',
      rawDetails: JSON.stringify(response, null, 2),
    }
  } catch (error) {
    return {
      status: 'error',
      isMock: false,
      title: 'Erro ao conectar com a Pagsmile',
      message:
        error instanceof Error
          ? error.message
          : 'Erro inesperado ao inicializar o SDK client-side.',
    }
  }
}