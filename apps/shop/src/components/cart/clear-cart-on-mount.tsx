'use client'

import { clearCart } from '@/lib/cart-store'
import { useEffect } from 'react'

// Rendered once an order exists: the paid cart must not be ordered twice.
export default function ClearCartOnMount() {
  useEffect(() => {
    clearCart()
  }, [])

  return null
}
