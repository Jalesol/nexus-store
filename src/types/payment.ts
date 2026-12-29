export type PaymentMethod = 'pix' | 'credit_card' | 'boleto'

export type PaymentStatus =
  | 'idle'
  | 'loading'
  | 'initiated'
  | 'success'
  | 'cancelled'
  | 'error'

export type MockScenario = 'initiated' | 'success' | 'cancelled' | 'error'

export interface Product {
  id: string
  name: string
  subtitle: string
  price: number
  imageUrl: string
  colors: string[]
}

export interface CheckoutCustomer {
  fullName: string
  email: string
  cpf: string
  phone: string
  cep: string
  paymentMethod: PaymentMethod
}

export interface PaymentResult {
  status: Exclude<PaymentStatus, 'idle' | 'loading'>
  title: string
  message: string
  isMock: boolean
  transactionRef?: string
  pixCode?: string
  rawDetails?: string
}