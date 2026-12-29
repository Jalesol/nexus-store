import type { Product } from '../types/payment'

export const NEXUS_PRODUCT: Product = {
  id: 'nexus-headphone-pro',
  name: 'Nexus Headphone Pro',
  subtitle: '40h de autonomia · Bluetooth 5.3 · Áudio Pro',
  price: 299.9,
  imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1000',
  colors: ['Obsidian Black', 'Volt Lime', 'Titanium Silver'],
}

export function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}