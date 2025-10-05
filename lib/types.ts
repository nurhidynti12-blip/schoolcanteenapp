export type UserRole = "student" | "admin"

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  studentId?: string
  createdAt: Date
}

export interface MenuItem {
  id: string
  name: string
  description: string
  price: number
  category: string
  image: string
  available: boolean
  createdAt: Date
}

export interface CartItem {
  menuItem: MenuItem
  quantity: number
}

export interface Order {
  id: string
  orderNumber: string
  userId: string
  userName: string
  items: Array<{
    menuItemId: string
    menuItemName: string
    quantity: number
    price: number
  }>
  totalAmount: number
  status: "pending" | "paid" | "processing" | "ready" | "completed" | "cancelled"
  paymentMethod: "cash" | "midtrans" | "online"
  paymentStatus: "pending" | "paid" | "failed"
  midtransToken?: string
  createdAt: Date
  updatedAt: Date
}
