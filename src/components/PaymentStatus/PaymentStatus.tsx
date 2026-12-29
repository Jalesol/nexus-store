import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react'
import type { PaymentResult, PaymentStatus as StatusType } from '../../types/payment'

interface PaymentStatusProps {
  status: StatusType
  result: PaymentResult | null
  onReset: () => void
}

const ACCENT: Record<
  Exclude<StatusType, 'idle' | 'loading'>,
  {
    border: string
    iconBg: string
    iconColor: string
    badge: string
    label: string
  }
> = {
  initiated: {
    border: 'border-[#c5ff4a]/40',
    iconBg: 'bg-[#c5ff4a]/15',
    iconColor: 'text-[#c5ff4a]',
    badge: 'bg-[#c5ff4a]/15 text-[#d8ff85] border-[#c5ff4a]/30',
    label: 'Pagamento iniciado',
  },
  success: {
    border: 'border-emerald-500/40',
    iconBg: 'bg-emerald-500/15',
    iconColor: 'text-emerald-400',
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    label: 'Sucesso',
  },
  cancelled: {
    border: 'border-amber-500/40',
    iconBg: 'bg-amber-500/15',
    iconColor: 'text-amber-400',
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    label: 'Cancelado',
  },
  error: {
    border: 'border-red-500/40',
    iconBg: 'bg-red-500/15',
    iconColor: 'text-red-400',
    badge: 'bg-red-500/15 text-red-300 border-red-500/30',
    label: 'Falha',
  },
}

export function PaymentStatus({ status, result, onReset }: PaymentStatusProps) {
  const [copied, setCopied] = useState(false)
  const isOpen = status !== 'idle'
  const canClose = status !== 'loading'

  useEffect(() => {
    if (!isOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && canClose) {
        onReset()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, canClose, onReset])

  async function handleCopyPix(code: string) {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  if (!isOpen) return null

  const style = status === 'loading' ? null : ACCENT[status]
  const Icon =
    status === 'success'
      ? CheckCircle2
      : status === 'cancelled'
        ? AlertTriangle
        : status === 'error'
          ? XCircle
          : Clock

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-modal-title"
      onClick={() => {
        if (canClose) onReset()
      }}
    >
      <div
        className={`relative w-full max-w-lg rounded-3xl border bg-[#151815] p-7 text-white shadow-2xl ${
          style ? style.border : 'border-white/15'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {canClose && (
          <button
            type="button"
            onClick={onReset}
            aria-label="Fechar janela de status"
            className="absolute right-5 top-5 rounded-lg p-1.5 text-zinc-400 transition hover:bg-white/10 hover:text-white"
          >
            <X size={20} />
          </button>
        )}

        {status === 'loading' ? (
          <div className="flex flex-col items-center py-6 text-center" role="status" aria-live="polite">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#c5ff4a]/10">
              <Loader2 className="h-8 w-8 animate-spin text-[#c5ff4a]" />
            </div>
            <h2 id="payment-modal-title" className="text-xl font-black">
              Processando pagamento...
            </h2>
            <p className="mt-2 max-w-sm text-sm text-zinc-400">
              Enviando sua solicitação para a API <strong>Juntos Se Faz (Staging)</strong>.
              Aguarde um instante.
            </p>
          </div>
        ) : (
          result &&
          style && (
            <div role={result.status === 'error' ? 'alert' : 'status'} aria-live="polite">
              <div className={`mb-5 flex h-14 w-14 items-center justify-center rounded-2xl ${style.iconBg}`}>
                <Icon className={`h-7 w-7 ${style.iconColor}`} />
              </div>

              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className={`rounded-full border px-3 py-1 text-xs font-bold ${style.badge}`}>
                  {style.label}
                </span>
                {result.isMock && (
                  <span className="rounded-full border border-amber-400/40 bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-200">
                    Simulação — não é aprovação real
                  </span>
                )}
              </div>

              <h2 id="payment-modal-title" className="text-2xl font-black tracking-tight">
                {result.title}
              </h2>

              <p className="mt-3 text-sm leading-6 text-zinc-300">{result.message}</p>

              {result.transactionRef && (
                <div className="mt-4 rounded-xl border border-white/10 bg-[#101210] px-4 py-3 text-xs text-zinc-400">
                  ID da transação:{' '}
                  <code className="font-semibold text-white">{result.transactionRef}</code>
                </div>
              )}

              {result.pixCode && (
                <div className="mt-3 rounded-xl border border-[#c5ff4a]/25 bg-[#101210] p-3 text-xs">
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#c5ff4a]">
                      Código Pix simulado (não pagável)
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyPix(result.pixCode!)}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-zinc-200 transition hover:border-[#c5ff4a] hover:text-[#c5ff4a]"
                    >
                      {copied ? <Check size={12} /> : <Copy size={12} />}
                      {copied ? 'Copiado!' : 'Copiar'}
                    </button>
                  </div>
                  <code className="block break-all text-zinc-300">{result.pixCode}</code>
                </div>
              )}

              {result.rawDetails && (
                <details className="mt-4 text-xs text-zinc-400">
                  <summary className="cursor-pointer font-semibold text-zinc-300 hover:text-white">
                    Ver resposta JSON
                  </summary>
                  <pre className="mt-2 max-h-48 overflow-auto rounded-xl border border-white/10 bg-[#101210] p-3 text-[11px] text-zinc-200">
                    {result.rawDetails}
                  </pre>
                </details>
              )}

              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={onReset}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#c5ff4a] px-5 py-3.5 text-sm font-bold text-black transition hover:bg-[#d4ff78]"
                >
                  <RotateCcw size={16} />
                  {result.status === 'error' ? 'Tentar novamente' : 'Voltar ao checkout'}
                </button>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  )
}