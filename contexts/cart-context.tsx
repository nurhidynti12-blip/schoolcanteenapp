"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import type { CartItem, MenuItem } from "@/lib/types"

interface CartContextType {
  items: CartItem[]
  addItem: (menuItem: MenuItem, quantity?: number) => void
  removeItem: (menuItemId: string) => void
  updateQuantity: (menuItemId: string, quantity: number) => void
  clearCart: () => void
  totalItems: number
  totalPrice: number
}

const CartContext = createContext<CartContextType | undefined>(undefined)

const CART_STORAGE_KEY = "canteen_cart"

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])

  useEffect(() => {
    console.log("[v0] CartProvider mounted, loading cart from localStorage")
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(CART_STORAGE_KEY)
      if (stored) {
        const parsedItems = JSON.parse(stored)
        console.log("[v0] Loaded cart items:", parsedItems)
        setItems(parsedItems)
      } else {
        console.log("[v0] No cart items in localStorage")
      }
    }
  }, [])

  useEffect(() => {
    if (typeof window !== "undefined") {
      console.log("[v0] Saving cart to localStorage:", items)
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
    }
  }, [items])

  const addItem = (menuItem: MenuItem, quantity = 1) => {
    console.log("[v0] addItem called with:", { menuItem: menuItem.name, quantity })
    setItems((prev) => {
      const existingItem = prev.find((item) => item.menuItem.id === menuItem.id)
      if (existingItem) {
        console.log("[v0] Item exists, updating quantity")
        return prev.map((item) =>
          item.menuItem.id === menuItem.id ? { ...item, quantity: item.quantity + quantity } : item,
        )
      }
      console.log("[v0] New item, adding to cart")
      return [...prev, { menuItem, quantity }]
    })
  }

  const removeItem = (menuItemId: string) => {
    console.log("[v0] removeItem called for:", menuItemId)
    setItems((prev) => prev.filter((item) => item.menuItem.id !== menuItemId))
  }

  const updateQuantity = (menuItemId: string, quantity: number) => {
    console.log("[v0] updateQuantity called:", { menuItemId, quantity })
    if (quantity <= 0) {
      removeItem(menuItemId)
      return
    }
    setItems((prev) => prev.map((item) => (item.menuItem.id === menuItemId ? { ...item, quantity } : item)))
  }

  const clearCart = () => {
    console.log("[v0] clearCart called")
    setItems([])
  }

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)
  const totalPrice = items.reduce((sum, item) => sum + item.menuItem.price * item.quantity, 0)

  console.log("[v0] Cart state:", { totalItems, totalPrice, itemCount: items.length })

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQuantity, clearCart, totalItems, totalPrice }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider")
  }
  return context
}
