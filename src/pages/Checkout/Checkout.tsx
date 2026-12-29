import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  ArrowLeft,
  CreditCard,
  Lock,
  Minus,
  Plus,
  QrCode,
  ReceiptText,
  ShieldCheck,
} from 'lucide-react'
import { NEXUS_PRODUCT, formatBRL } from '../../data/product'
import {
  formatCEP,
  formatCPF,
  formatPhone,
  isValidCPF,
  onlyDigits,
} from '../../utils/masks'
import { createJsfPayment, getJsfConfig } from '../../services/juntoSeFazService'
import { PaymentStatus } from '../../components/PaymentStatus/PaymentStatus'
import type {
  MockScenario,
  PaymentMethod,
  PaymentResult,
  PaymentStatus as StatusType,
} from '../../types/payment'

const checkoutSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, 'Informe seu nome completo.')
    .refine((val) => val.split(/\s+/).length >= 2, 'Digite nome e sobrenome.'),
  email: z
    .string()
    .trim()
    .min(1, 'Informe seu e-mail.')
    .refine(
      (val) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val),
      'Informe um e-mail válido.',
    ),
  cpf: z
    .string()
    .min(1, 'Informe seu CPF.')
    .refine((val) => isValidCPF(val), 'CPF inválido. Verifique os dígitos.'),
  phone: z
    .string()
    .min(1, 'Informe seu telefone.')
    .refine((val) => {
      const d = onlyDigits(val).length
      return d === 10 || d === 11
    }, 'Informe um telefone com DDD (10 ou 11 dígitos).'),
  cep: z
    .string()
    .min(1, 'Informe seu CEP.')
    .refine((val) => onlyDigits(val).length === 8, 'O CEP deve ter 8 dígitos.'),
  paymentMethod: z.enum(['pix', 'credit_card', 'boleto']),
})

type CheckoutFormValues = z.infer<typeof checkoutSchema>

interface CheckoutProps {
  quantity: number
  onQuantityChange: (next: number) => void
}

const METHODS: Array<{ id: PaymentMethod; label: string; desc: string; icon: typeof QrCode }> = [
  { id: 'pix', label: 'Pix', desc: 'Aprovação instantânea', icon: QrCode },
  { id: 'credit_card', label: 'Cartão', desc: 'Crédito à vista ou 12x', icon: CreditCard },
  { id: 'boleto', label: 'Boleto', desc: 'Até 2 dias úteis', icon: ReceiptText },
]

export function Checkout({ quantity, onQuantityChange }: CheckoutProps) {
  const gateway = getJsfConfig()
  const [runtimeToken, setRuntimeToken] = useState('')
  const hasToken = Boolean(runtimeToken.trim() || gateway.envToken)
  const isMockMode = !hasToken

  const [selectedColor, setSelectedColor] = useState(NEXUS_PRODUCT.colors[0])
  const [mockScenario, setMockScenario] = useState<MockScenario>('initiated')
  const [status, setStatus] = useState<StatusType>('idle')
  const [result, setResult] = useState<PaymentResult | null>(null)

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: '',
      email: '',
      cpf: '',
      phone: '',
      cep: '',
      paymentMethod: 'pix',
    },
  })

  const activeMethod = useWatch({ control, name: 'paymentMethod' })
  const total = NEXUS_PRODUCT.price * quantity

  async function onSubmit(data: CheckoutFormValues) {
    setStatus('loading')
    setResult(null)

    const paymentResult = await createJsfPayment({
      product: NEXUS_PRODUCT,
      quantity,
      color: selectedColor,
      customer: data,
      runtimeToken,
      mockScenario,
    })

    setResult(paymentResult)
    setStatus(paymentResult.status)
  }

  const inputClass = (hasError: boolean) =>
    `w-full rounded-xl border bg-[#101210] px-4 py-3 text-sm text-white placeholder:text-zinc-600 transition focus:outline-none focus:ring-2 ${
      hasError
        ? 'border-red-500/80 focus:border-red-500 focus:ring-red-500/20'
        : 'border-white/10 focus:border-[#c5ff4a] focus:ring-[#c5ff4a]/20'
    }`

  return (
    <main className="min-h-screen bg-[#101210] px-6 py-12 text-white md:py-16">
      <PaymentStatus
        status={status}
        result={result}
        onReset={() => {
          setStatus('idle')
          setResult(null)
        }}
      />

      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-[#c5ff4a]"
          >
            <ArrowLeft size={18} />
            Voltar para a loja
          </Link>

          <span
            className={`rounded-full border px-4 py-1.5 text-xs font-bold uppercase tracking-wider ${
              isMockMode
                ? 'border-amber-400/30 bg-amber-400/10 text-amber-300'
                : 'border-[#c5ff4a]/30 bg-[#c5ff4a]/10 text-[#c5ff4a]'
            }`}
          >
            {isMockMode ? 'Modo Demonstração (Mock)' : 'Juntos Se Faz · Staging'}
          </span>
        </div>

        {isMockMode && (
          <div
            role="note"
            className="mb-8 rounded-2xl border border-[#c5ff4a]/25 bg-[#151815] p-5 text-sm text-zinc-300"
          >
            <strong className="text-[#c5ff4a]">Segurança client-side:</strong> o Bearer
            token da <strong>Juntos Se Faz (Staging)</strong> é privado e não fica no
            repositório. Configure <code>VITE_JSF_STAGING_TOKEN</code> no{' '}
            <code>.env</code> local ou cole seu token no campo abaixo (apenas em memória)
            para chamar <code>POST /api/v1/payments</code>. Sem token, o fluxo roda em
            simulação local claramente identificada.
          </div>
        )}

        <div className="grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:items-start">
          {/* Resumo do pedido */}
          <aside className="rounded-3xl border border-white/10 bg-[#151815] p-7">
            <h1 className="text-2xl font-black tracking-tight">Resumo do pedido</h1>

            <div className="mt-6 flex items-center gap-5 border-b border-white/10 pb-6">
              <img
                src={NEXUS_PRODUCT.imageUrl}
                alt={NEXUS_PRODUCT.name}
                className="h-24 w-24 shrink-0 rounded-2xl border border-white/10 bg-[#101210] object-cover"
              />
              <div className="min-w-0 flex-1">
                <h2 className="font-bold text-white">{NEXUS_PRODUCT.name}</h2>
                <p className="mt-1 text-xs text-zinc-400">{NEXUS_PRODUCT.subtitle}</p>
                <p className="mt-2 text-lg font-black text-[#c5ff4a]">
                  {formatBRL(NEXUS_PRODUCT.price)}
                </p>
              </div>
            </div>

            {/* Seleção de cor */}
            <div className="mt-6">
              <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                Cor selecionada
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {NEXUS_PRODUCT.colors.map((color) => {
                  const active = color === selectedColor
                  return (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                        active
                          ? 'border-[#c5ff4a] bg-[#c5ff4a]/10 text-[#c5ff4a]'
                          : 'border-white/10 bg-[#101210] text-zinc-400 hover:border-white/25'
                      }`}
                    >
                      {color}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Quantidade */}
            <div className="mt-6 flex items-center justify-between border-b border-white/10 pb-6">
              <span className="text-sm text-zinc-400">Quantidade</span>
              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#101210] p-1">
                <button
                  type="button"
                  aria-label="Diminuir quantidade"
                  onClick={() => onQuantityChange(Math.max(1, quantity - 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-300 transition hover:bg-white/10"
                >
                  <Minus size={15} />
                </button>
                <span className="min-w-6 text-center text-sm font-bold">{quantity}</span>
                <button
                  type="button"
                  aria-label="Aumentar quantidade"
                  onClick={() => onQuantityChange(Math.min(10, quantity + 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-300 transition hover:bg-white/10"
                >
                  <Plus size={15} />
                </button>
              </div>
            </div>

            {/* Totais */}
            <div className="mt-6 space-y-3 text-sm">
              <div className="flex justify-between text-zinc-400">
                <span>Subtotal</span>
                <span>{formatBRL(total)}</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>Frete</span>
                <span className="font-semibold text-[#c5ff4a]">Grátis</span>
              </div>
              <div className="flex justify-between border-t border-white/10 pt-4 text-lg font-black">
                <span>Total</span>
                <span className="text-[#c5ff4a]">{formatBRL(total)}</span>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-3 rounded-xl bg-black/30 p-4 text-xs text-zinc-400">
              <ShieldCheck size={18} className="shrink-0 text-[#c5ff4a]" />
              <span>
                Integração via{' '}
                <strong className="text-white">Juntos Se Faz Gateway (Staging)</strong>,
                sem armazenar tokens privados no código-fonte.
              </span>
            </div>
          </aside>

          {/* Formulário */}
          <section className="rounded-3xl border border-white/10 bg-[#151815] p-7">
            <h2 className="text-2xl font-black tracking-tight">Dados para pagamento</h2>
            <p className="mt-1 text-sm text-zinc-400">
              Preencha suas informações para iniciar o checkout.
            </p>

            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="mt-7 space-y-5"
            >
              <div>
                <label htmlFor="fullName" className="mb-1.5 block text-sm font-semibold">
                  Nome completo
                </label>
                <input
                  id="fullName"
                  type="text"
                  autoComplete="name"
                  placeholder="Ex.: Lucas Jales"
                  aria-invalid={Boolean(errors.fullName)}
                  className={inputClass(Boolean(errors.fullName))}
                  {...register('fullName')}
                />
                {errors.fullName && (
                  <p role="alert" className="mt-1.5 text-xs text-red-400">
                    {errors.fullName.message}
                  </p>
                )}
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="email" className="mb-1.5 block text-sm font-semibold">
                    E-mail
                  </label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="voce@exemplo.com"
                    aria-invalid={Boolean(errors.email)}
                    className={inputClass(Boolean(errors.email))}
                    {...register('email')}
                  />
                  {errors.email && (
                    <p role="alert" className="mt-1.5 text-xs text-red-400">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="cpf" className="mb-1.5 block text-sm font-semibold">
                    CPF
                  </label>
                  <input
                    id="cpf"
                    type="text"
                    inputMode="numeric"
                    placeholder="000.000.000-00"
                    aria-invalid={Boolean(errors.cpf)}
                    className={inputClass(Boolean(errors.cpf))}
                    {...register('cpf', {
                      onChange: (e) => setValue('cpf', formatCPF(e.target.value)),
                    })}
                  />
                  {errors.cpf ? (
                    <p role="alert" className="mt-1.5 text-xs text-red-400">
                      {errors.cpf.message}
                    </p>
                  ) : (
                    <p className="mt-1.5 text-xs text-zinc-500">
                      Somente números ou com pontuação
                    </p>
                  )}
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="phone" className="mb-1.5 block text-sm font-semibold">
                    Telefone
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    placeholder="(11) 98765-4321"
                    aria-invalid={Boolean(errors.phone)}
                    className={inputClass(Boolean(errors.phone))}
                    {...register('phone', {
                      onChange: (e) => setValue('phone', formatPhone(e.target.value)),
                    })}
                  />
                  {errors.phone && (
                    <p role="alert" className="mt-1.5 text-xs text-red-400">
                      {errors.phone.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="cep" className="mb-1.5 block text-sm font-semibold">
                    CEP
                  </label>
                  <input
                    id="cep"
                    type="text"
                    inputMode="numeric"
                    autoComplete="postal-code"
                    placeholder="00000-000"
                    aria-invalid={Boolean(errors.cep)}
                    className={inputClass(Boolean(errors.cep))}
                    {...register('cep', {
                      onChange: (e) => setValue('cep', formatCEP(e.target.value)),
                    })}
                  />
                  {errors.cep && (
                    <p role="alert" className="mt-1.5 text-xs text-red-400">
                      {errors.cep.message}
                    </p>
                  )}
                </div>
              </div>

              <fieldset>
                <legend className="mb-2.5 text-sm font-semibold">
                  Forma de pagamento
                </legend>
                <div className="grid gap-3 sm:grid-cols-3">
                  {METHODS.map(({ id, label, desc, icon: Icon }) => {
                    const selected = activeMethod === id
                    return (
                      <label
                        key={id}
                        className={`flex cursor-pointer flex-col gap-1.5 rounded-xl border p-3.5 transition ${
                          selected
                            ? 'border-[#c5ff4a] bg-[#c5ff4a]/10'
                            : 'border-white/10 bg-[#101210] hover:border-white/25'
                        }`}
                      >
                        <input
                          type="radio"
                          value={id}
                          className="sr-only"
                          {...register('paymentMethod')}
                        />
                        <Icon
                          size={18}
                          className={selected ? 'text-[#c5ff4a]' : 'text-zinc-400'}
                        />
                        <span className="text-sm font-bold">{label}</span>
                        <span className="text-xs text-zinc-500">{desc}</span>
                      </label>
                    )
                  })}
                </div>
              </fieldset>

              <div className="rounded-xl border border-white/10 bg-[#101210] p-4">
                <label
                  htmlFor="stagingToken"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-400"
                >
                  Token Bearer de Staging (opcional — fica só em memória)
                </label>
                <input
                  id="stagingToken"
                  type="password"
                  autoComplete="off"
                  placeholder={
                    gateway.envToken
                      ? 'Usando token do arquivo .env local'
                      : 'Cole seu token de staging da Juntos Se Faz'
                  }
                  value={runtimeToken}
                  onChange={(e) => setRuntimeToken(e.target.value)}
                  className={inputClass(false)}
                />
                <p className="mt-1.5 text-xs text-zinc-500">
                  Não é salvo no navegador. Envia POST para{' '}
                  <code>{gateway.baseUrl}/api/v1/payments</code>.
                </p>
              </div>

              {isMockMode && (
                <fieldset className="rounded-xl border border-white/10 bg-[#101210] p-4">
                  <legend className="px-2 text-xs font-bold uppercase tracking-wider text-zinc-400">
                    Simular retorno da gateway (quando sem token)
                  </legend>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {(
                      [
                        ['initiated', 'Iniciado'],
                        ['success', 'Sucesso (simulado)'],
                        ['cancelled', 'Cancelado'],
                        ['error', 'Falha'],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setMockScenario(id)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                          mockScenario === id
                            ? 'bg-[#c5ff4a] text-black'
                            : 'border border-white/10 bg-[#151815] text-zinc-400 hover:text-white'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </fieldset>
              )}

              <button
                type="submit"
                disabled={status === 'loading'}
                aria-busy={status === 'loading'}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#c5ff4a] px-6 py-4 text-base font-bold text-black transition hover:bg-[#d4ff78] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Lock size={18} />
                {status === 'loading'
                  ? 'Processando...'
                  : `Iniciar pagamento · ${formatBRL(total)}`}
              </button>
            </form>
          </section>
        </div>
      </div>
    </main>
  )
}