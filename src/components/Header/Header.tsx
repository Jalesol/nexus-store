import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ShoppingBag, Search, Menu, X } from 'lucide-react'

interface HeaderProps {
  cartCount: number
}

export function Header({ cartCount }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#101210]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
        <Link to="/" className="text-2xl font-black tracking-tighter">
          NEXUS<span className="text-[#c5ff4a]">.</span>
        </Link>

        <nav className="hidden items-center gap-10 text-sm text-zinc-400 md:flex">
          <a href="/#produto" className="transition hover:text-[#c5ff4a]">
            Produtos
          </a>
          <a href="/#beneficios" className="transition hover:text-[#c5ff4a]">
            Benefícios
          </a>
          <a href="/#sobre" className="transition hover:text-[#c5ff4a]">
            Sobre
          </a>
        </nav>

        <div className="flex items-center gap-5">
          <a
            href="/#produto"
            aria-label="Ver produto"
            className="text-zinc-400 transition hover:text-[#c5ff4a]"
          >
            <Search size={20} />
          </a>

          <Link
            to="/checkout"
            aria-label={`Ir para o checkout (${cartCount} item)`}
            className="relative text-zinc-400 transition hover:text-[#c5ff4a]"
          >
            <ShoppingBag size={21} />
            <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-[#c5ff4a] text-[10px] font-bold text-black">
              {cartCount}
            </span>
          </Link>

          <button
            type="button"
            aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="text-zinc-400 md:hidden"
          >
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="border-t border-white/10 bg-[#101210] px-6 py-4 md:hidden">
          <div className="flex flex-col gap-4 text-sm text-zinc-300">
            <a href="/#produto" onClick={() => setMenuOpen(false)}>
              Produtos
            </a>
            <a href="/#beneficios" onClick={() => setMenuOpen(false)}>
              Benefícios
            </a>
            <Link
              to="/checkout"
              onClick={() => setMenuOpen(false)}
              className="font-bold text-[#c5ff4a]"
            >
              Ir para o checkout
            </Link>
          </div>
        </nav>
      )}
    </header>
  )
}