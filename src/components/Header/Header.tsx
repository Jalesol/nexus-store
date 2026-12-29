
import { ShoppingBag, Search, Menu } from 'lucide-react'

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#101210]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">

        <a href="/" className="text-2xl font-black tracking-tighter">
          NEXUS<span className="text-[#c5ff4a]">.</span>
        </a>

        <nav className="hidden items-center gap-10 text-sm text-zinc-400 md:flex">
          <a href="#produto" className="transition hover:text-[#c5ff4a]">
            Produtos
          </a>

          <a href="#sobre" className="transition hover:text-[#c5ff4a]">
            Sobre
          </a>

          <a href="#beneficios" className="transition hover:text-[#c5ff4a]">
            Benefícios
          </a>
        </nav>

        <div className="flex items-center gap-5">
          <button
            aria-label="Pesquisar produtos"
            className="text-zinc-400 transition hover:text-[#c5ff4a]"
          >
            <Search size={20} />
          </button>

          <button
            aria-label="Sacola de compras"
            className="relative text-zinc-400 transition hover:text-[#c5ff4a]"
          >
            <ShoppingBag size={21} />
            <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-[#c5ff4a] text-[10px] font-bold text-black">
              0
            </span>
          </button>

          <button
            aria-label="Abrir menu"
            className="text-zinc-400 md:hidden"
          >
            <Menu size={23} />
          </button>
        </div>

      </div>
    </header>
  )
}
