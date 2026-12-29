import { Link } from 'react-router-dom'
import { ArrowRight, ShieldCheck, Truck, Headphones } from 'lucide-react'

export function Home() {
  return (
    <main className="min-h-screen bg-[#101210] text-white">

      {/* Apresentação do produto */}
      <section
        id="produto"
        className="mx-auto grid max-w-7xl items-center gap-16 px-8 py-28 md:grid-cols-2 md:gap-20 md:py-36"
      >

        {/* Conteúdo textual */}
        <div className="flex flex-col items-start">

          <span className="mb-8 inline-block rounded-full border border-[#c5ff4a]/30 bg-[#c5ff4a]/10 px-5 py-3 text-xs font-bold uppercase tracking-[0.2em] text-[#c5ff4a]">
            Tecnologia premium
          </span>

          <h1 className="max-w-xl text-5xl font-black leading-[1.2] tracking-tight md:text-7xl">
            O som que
            <span className="block text-[#c5ff4a]">
              acompanha
            </span>
            você.
          </h1>

          <p className="mt-9 max-w-lg text-lg leading-8 text-zinc-400">
            Descubra uma nova experiência sonora com o Nexus Headphone Pro.
            Tecnologia, conforto e qualidade em cada detalhe.
          </p>

          {/* Ações */}
          <div className="mt-12 flex flex-wrap items-center gap-7">

           <Link
  to="/checkout"
  className="flex items-center gap-4 rounded-xl bg-[#c5ff4a] px-8 py-5 font-bold text-black shadow-lg shadow-[#c5ff4a]/10 transition duration-300 hover:scale-105 hover:bg-[#d4ff78]"
>
  Comprar agora
  <ArrowRight size={20} />
</Link>
            <span className="text-sm text-zinc-400">
              Frete para todo o Brasil
            </span>

          </div>

          {/* Características */}
          <div className="mt-20 flex w-full flex-wrap gap-x-12 gap-y-8 border-t border-white/10 pt-10">

            <div>
              <p className="text-3xl font-black">40h</p>
              <p className="mt-2 text-sm text-zinc-500">Autonomia de bateria</p>
            </div>

            <div>
              <p className="text-3xl font-black">Bluetooth</p>
              <p className="mt-2 text-sm text-zinc-500">Conectividade</p>
            </div>

            <div>
              <p className="text-3xl font-black">Pro</p>
              <p className="mt-2 text-sm text-zinc-500">Qualidade sonora</p>
            </div>

          </div>

        </div>

        {/* Imagem do produto */}
        <div className="relative flex min-h-[480px] items-center justify-center overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#20251d] to-[#141614] p-10 md:min-h-[560px]">

          <div className="absolute h-80 w-80 rounded-full bg-[#c5ff4a]/10 blur-3xl" />

          <img
            src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1000"
            alt="Headphone premium Nexus Pro"
            className="relative z-10 w-full max-w-lg object-contain drop-shadow-2xl transition duration-500 hover:scale-105"
          />

          {/* Preço */}
          <div className="absolute bottom-8 left-8 rounded-2xl border border-white/10 bg-black/50 px-7 py-5 backdrop-blur-xl">

            <p className="text-xs uppercase tracking-wider text-zinc-400">
              Preço especial
            </p>

            <p className="mt-2 text-3xl font-black text-[#c5ff4a]">
              R$ 299,90
            </p>

          </div>

        </div>

      </section>

      {/* Benefícios */}
      <section
        id="beneficios"
        className="border-y border-white/10 bg-[#151815]"
      >

        <div className="mx-auto grid max-w-7xl gap-12 px-8 py-16 md:grid-cols-3 md:gap-16">

          <div className="flex items-center gap-5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#c5ff4a]/10">
              <Truck className="text-[#c5ff4a]" size={28} />
            </div>

            <div>
              <p className="font-bold">Entrega segura</p>
              <p className="mt-2 text-sm text-zinc-500">
                Compra com tranquilidade
              </p>
            </div>
          </div>

          <div className="flex items-center gap-5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#c5ff4a]/10">
              <ShieldCheck className="text-[#c5ff4a]" size={28} />
            </div>

            <div>
              <p className="font-bold">Pagamento protegido</p>
              <p className="mt-2 text-sm text-zinc-500">
                Tecnologia de pagamento
              </p>
            </div>
          </div>

          <div className="flex items-center gap-5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#c5ff4a]/10">
              <Headphones className="text-[#c5ff4a]" size={28} />
            </div>

            <div>
              <p className="font-bold">Suporte especializado</p>
              <p className="mt-2 text-sm text-zinc-500">
                Estamos aqui para ajudar
              </p>
            </div>
          </div>

        </div>

      </section>

      {/* Rodapé */}
      <footer
        id="sobre"
        className="px-8 py-14 text-center text-sm text-zinc-500"
      >
        © 2026 NEXUS STORE — Criado por Lucas Jales.
      </footer>

    </main>
  )
}
