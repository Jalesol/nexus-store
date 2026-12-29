import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Loader2,
  RotateCcw,
  XCircle,
} from 'lucide-react'
import type { PaymentResult, PaymentStatus as StatusType } from '../../types/payment'

interface PaymentStatusProps {
  status: StatusType
  result: PaymentResult | null
  onReset: () => void
}

const STYLES: Record<Exclude<StatusType, 'idle' | 'loading'>, string> = {
  initiated: 'border-[#c5ff4a]/40 bg-[#c5ff4a]/10 text-[#d8ff85]',
  success: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
  cancelled: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
  error: 'border-red-500/40 bg-red-500/10 text-red-300',
}

export function PaymentStatus({ status, result, onReset }: PaymentStatusProps) {
  if (status === 'idle') return null

  if (status === 'loading') {
    return (
      <div
        role="status"
        aria-live="polite"
        className="mb-8 flex items-center gap-4 rounded-2xl border border-white/15 bg-[#151815] p-6"
      >
        <Loader2 className="h-6 w-6 shrink-0 animate-spin text-[#c5ff4a]" />
        <div>
          <p className="font-bold text-white">Preparando pagamento...</p>
          <p className="text-sm text-zinc-400">
            Validando dados e comunicando com a integração client-side da Pagsmile.
          </p>
        </div>
      </div>
    )
  }

  if (!result) return null

  const Icon =
    result.status === 'success'
      ? CheckCircle2
      : result.status === 'cancelled'
        ? AlertTriangle
        : result.status === 'error'
          ? XCircle
          : Clock

  return (
    <section
      role={result.status === 'error' ? 'alert' : 'status'}
      aria-live="polite"
      className={`mb-8 rounded-2xl border p-6 ${STYLES[result.status]}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <Icon className="mt-0.5 h-6 w-6 shrink-0" />
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold text-white">{result.title}</h2>
              {result.isMock && (
                <span className="rounded-full border border-amber-400/40 bg-amber-400/15 px-3 py-0.5 text-xs font-semibold text-amber-200">
                  Simulação de interface (não é cobrança real)
                </span>
              )}
            </div>
            <p className="text-sm text-zinc-200">{result.message}</p>
            {result.transactionRef && (
              <p className="text-xs text-zinc-400">
                Referência: <code className="text-zinc-200">{result.transactionRef}</code>
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-black/30 px-4 py-2 text-sm font-semibold text-white transition hover:border-[#c5ff4a] hover:text-[#c5ff4a]"
        >
          <RotateCcw size={15} />
          Tentar novamente
        </button>
      </div>

      {result.rawDetails && (
        <details className="mt-4 text-xs text-zinc-300">
          <summary className="cursor-pointer font-semibold">
            Ver retorno técnico do SDK
          </summary>
          <pre className="mt-2 overflow-x-auto rounded-lg bg-black/50 p-3">
            {result.rawDetails}
          </pre>
        </details>
      )}
    </section>
  )
}