"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { AdminLayout } from "@/components/admin-layout"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search } from "lucide-react"
import { getOrders } from "@/lib/orders"
import type { Order } from "@/lib/types"

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const router = useRouter()

  useEffect(() => {
    const allOrders = getOrders()
    setOrders(allOrders)
    setFilteredOrders(allOrders)
  }, [])

  useEffect(() => {
    let filtered = orders

    // Filter by status
    if (statusFilter !== "all") {
      filtered = filtered.filter((order) => order.status === statusFilter)
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(
        (order) =>
          order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
          order.userName.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    }

    setFilteredOrders(filtered)
  }, [orders, statusFilter, searchQuery])

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price)
  }

  const getStatusBadge = (status: Order["status"]) => {
    const statusConfig = {
      pending: { label: "Menunggu", variant: "secondary" as const },
      paid: { label: "Dibayar", variant: "default" as const },
      processing: { label: "Diproses", variant: "default" as const },
      ready: { label: "Siap Diambil", variant: "default" as const },
      completed: { label: "Selesai", variant: "default" as const },
      cancelled: { label: "Dibatalkan", variant: "destructive" as const },
    }
    return statusConfig[status]
  }

  return (
    <AdminLayout title="Kelola Pesanan">
      <div className="space-y-4 sm:space-y-6">
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Cari nomor pesanan atau nama..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-[180px] h-10">
              <SelectValue placeholder="Filter status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Status</SelectItem>
              <SelectItem value="pending">Menunggu</SelectItem>
              <SelectItem value="paid">Dibayar</SelectItem>
              <SelectItem value="processing">Diproses</SelectItem>
              <SelectItem value="ready">Siap Diambil</SelectItem>
              <SelectItem value="completed">Selesai</SelectItem>
              <SelectItem value="cancelled">Dibatalkan</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Card>
          <CardContent className="p-0">
            {filteredOrders.length === 0 ? (
              <div className="text-center py-12 text-sm text-muted-foreground">
                {searchQuery || statusFilter !== "all" ? "Tidak ada pesanan yang sesuai" : "Belum ada pesanan"}
              </div>
            ) : (
              <div className="divide-y">
                {filteredOrders.map((order) => {
                  const statusBadge = getStatusBadge(order.status)
                  return (
                    <div
                      key={order.id}
                      className="p-3 sm:p-4 hover:bg-accent cursor-pointer transition-colors"
                      onClick={() => router.push(`/admin/orders/${order.id}`)}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2 flex-wrap">
                            <p className="font-semibold text-sm sm:text-lg truncate">{order.orderNumber}</p>
                            <Badge variant={statusBadge.variant} className="text-[10px] sm:text-xs shrink-0">
                              {statusBadge.label}
                            </Badge>
                            {order.paymentStatus === "paid" && (
                              <Badge
                                variant="outline"
                                className="bg-green-50 text-green-700 border-green-200 text-[10px] sm:text-xs shrink-0"
                              >
                                Lunas
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs sm:text-sm font-medium mb-1 truncate">{order.userName}</p>
                          <p className="text-[10px] sm:text-sm text-muted-foreground mb-2">
                            {new Date(order.createdAt).toLocaleString("id-ID")}
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {order.items.slice(0, 2).map((item, index) => (
                              <span key={index} className="text-[10px] sm:text-xs bg-muted px-2 py-1 rounded truncate">
                                {item.quantity}x {item.menuItemName}
                              </span>
                            ))}
                            {order.items.length > 2 && (
                              <span className="text-[10px] sm:text-xs bg-muted px-2 py-1 rounded">
                                +{order.items.length - 2} lainnya
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-bold text-sm sm:text-lg text-orange-600 whitespace-nowrap">
                            {formatPrice(order.totalAmount)}
                          </p>
                          <p className="text-[10px] sm:text-xs text-muted-foreground capitalize">
                            {order.paymentMethod}
                          </p>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  )
}
