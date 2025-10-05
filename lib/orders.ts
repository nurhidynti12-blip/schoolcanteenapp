"use client"

import type { Order } from "./types"

const ORDERS_STORAGE_KEY = "canteen_orders"

export function saveOrder(order: Order): void {
  if (typeof window !== "undefined") {
    const orders = getOrders()
    orders.unshift(order)
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders))
  }
}

export function getOrders(): Order[] {
  if (typeof window !== "undefined") {
    const stored = localStorage.getItem(ORDERS_STORAGE_KEY)
    if (stored) {
      return JSON.parse(stored)
    }
  }
  return []
}

export function getOrderById(orderId: string): Order | null {
  const orders = getOrders()
  return orders.find((order) => order.id === orderId) || null
}

export function updateOrderStatus(
  orderId: string,
  status: Order["status"],
  paymentStatus?: Order["paymentStatus"],
): void {
  if (typeof window !== "undefined") {
    const orders = getOrders()
    const updatedOrders = orders.map((order) => {
      if (order.id === orderId) {
        return {
          ...order,
          status,
          paymentStatus: paymentStatus || order.paymentStatus,
          updatedAt: new Date(),
        }
      }
      return order
    })
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updatedOrders))
  }
}

export function generateOrderNumber(): string {
  const date = new Date()
  const year = date.getFullYear().toString().slice(-2)
  const month = (date.getMonth() + 1).toString().padStart(2, "0")
  const day = date.getDate().toString().padStart(2, "0")
  const random = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, "0")
  return `ORD${year}${month}${day}${random}`
}
