"use client"

import { useState, useEffect } from "react"
import { AdminLayout } from "@/components/admin-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { getOrders } from "@/lib/orders"
import { ShoppingBag, DollarSign, Clock, CheckCircle2 } from "lucide-react"
import type { Order } from "@/lib/types"
import Link from "next/link"

export default function AdminDashboardPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    todayRevenue: 0,
    completedToday: 0,
  })

  useEffect(() => {
    const allOrders = getOrders()
    setOrders(allOrders)

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const todayOrders = allOrders.filter((order) => {
      const orderDate = new Date(order.createdAt)
      orderDate.setHours(0, 0, 0, 0)
      return orderDate.getTime() === today.getTime()
    })

    const pendingOrders = allOrders.filter((order) => ["pending", "paid", "processing", "ready"].includes(order.status))

    const todayRevenue = todayOrders
      .filter((order) => order.paymentStatus === "paid")
      .reduce((sum, order) => sum + order.totalAmount, 0)

    const completedToday = todayOrders.filter((order) => order.status === "completed").length

    setStats({
      totalOrders: allOrders.length,
      pendingOrders: pendingOrders.length,
      todayRevenue,
      completedToday,
    })
  }, [])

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

  const recentOrders = orders.slice(0, 5)

  return (
    <AdminLayout title="Dashboard">
      <div className="space-y-4 sm:space-y-6">
        <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-xs sm:text-sm font-medium">Total Pesanan</CardTitle>
              <ShoppingBag className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-xl sm:text-2xl font-bold">{stats.totalOrders}</div>
              <p className="text-[10px] sm:text-xs text-muted-foreground">Semua waktu</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-xs sm:text-sm font-medium">Pesanan Aktif</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-xl sm:text-2xl font-bold">{stats.pendingOrders}</div>
              <p className="text-[10px] sm:text-xs text-muted-foreground">Perlu diproses</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-xs sm:text-sm font-medium">Pendapatan Hari Ini</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-base sm:text-2xl font-bold">{formatPrice(stats.todayRevenue)}</div>
              <p className="text-[10px] sm:text-xs text-muted-foreground">Dari pesanan lunas</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-xs sm:text-sm font-medium">Selesai Hari Ini</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-xl sm:text-2xl font-bold">{stats.completedToday}</div>
              <p className="text-[10px] sm:text-xs text-muted-foreground">Pesanan selesai</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base sm:text-lg">Pesanan Terbaru</CardTitle>
              <Link href="/admin/orders">
                <Badge variant="outline" className="cursor-pointer hover:bg-accent text-xs">
                  Lihat Semua
                </Badge>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {recentOrders.length === 0 ? (
              <div className="text-center py-8 text-sm text-muted-foreground">Belum ada pesanan</div>
            ) : (
              <div className="space-y-3 sm:space-y-4">
                {recentOrders.map((order) => {
                  const statusBadge = getStatusBadge(order.status)
                  return (
                    <Link key={order.id} href={`/admin/orders/${order.id}`}>
                      <div className="flex items-start justify-between p-3 sm:p-4 rounded-lg border hover:bg-accent cursor-pointer transition-colors gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <p className="font-semibold text-sm sm:text-base truncate">{order.orderNumber}</p>
                            <Badge variant={statusBadge.variant} className="text-[10px] sm:text-xs shrink-0">
                              {statusBadge.label}
                            </Badge>
                          </div>
                          <p className="text-xs sm:text-sm text-muted-foreground truncate">{order.userName}</p>
                          <p className="text-[10px] sm:text-xs text-muted-foreground">
                            {new Date(order.createdAt).toLocaleString("id-ID")}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-bold text-sm sm:text-base text-orange-600 whitespace-nowrap">
                            {formatPrice(order.totalAmount)}
                          </p>
                          <p className="text-[10px] sm:text-xs text-muted-foreground">{order.items.length} item</p>
                        </div>
                      </div>
                    </Link>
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
