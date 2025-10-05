"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { StudentLayout } from "@/components/student-layout"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Receipt, Clock, CheckCircle2, XCircle } from "lucide-react"
import { getOrders } from "@/lib/orders"
import { useAuth } from "@/contexts/auth-context"
import type { Order } from "@/lib/types"

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [activeTab, setActiveTab] = useState<"active" | "history">("active")
  const { user } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (user) {
      const allOrders = getOrders()
      const userOrders = allOrders.filter((order) => order.userId === user.id)
      setOrders(userOrders)
    }
  }, [user])

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price)
  }

  const getStatusBadge = (status: Order["status"]) => {
    const statusConfig = {
      pending: { label: "Menunggu", variant: "secondary" as const, icon: Clock },
      paid: { label: "Dibayar", variant: "default" as const, icon: CheckCircle2 },
      processing: { label: "Diproses", variant: "default" as const, icon: Clock },
      ready: { label: "Siap Diambil", variant: "default" as const, icon: CheckCircle2 },
      completed: { label: "Selesai", variant: "default" as const, icon: CheckCircle2 },
      cancelled: { label: "Dibatalkan", variant: "destructive" as const, icon: XCircle },
    }
    return statusConfig[status]
  }

  const activeOrders = orders.filter((order) => ["pending", "paid", "processing", "ready"].includes(order.status))
  const historyOrders = orders.filter((order) => ["completed", "cancelled"].includes(order.status))

  const OrderCard = ({ order }: { order: Order }) => {
    const statusBadge = getStatusBadge(order.status)
    const StatusIcon = statusBadge.icon

    return (
      <Card
        className="cursor-pointer hover:shadow-md transition-shadow"
        onClick={() => router.push(`/orders/${order.id}`)}
      >
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-3">
            <div>
              <p className="font-semibold text-lg">{order.orderNumber}</p>
              <p className="text-sm text-muted-foreground">{new Date(order.createdAt).toLocaleString("id-ID")}</p>
            </div>
            <Badge variant={statusBadge.variant} className="flex items-center gap-1">
              <StatusIcon className="h-3 w-3" />
              {statusBadge.label}
            </Badge>
          </div>
          <div className="space-y-1 mb-3">
            {order.items.slice(0, 2).map((item, index) => (
              <p key={index} className="text-sm text-muted-foreground">
                {item.quantity}x {item.menuItemName}
              </p>
            ))}
            {order.items.length > 2 && (
              <p className="text-sm text-muted-foreground">+{order.items.length - 2} item lainnya</p>
            )}
          </div>
          <div className="flex items-center justify-between pt-3 border-t">
            <span className="text-sm text-muted-foreground">Total</span>
            <span className="font-bold text-orange-600">{formatPrice(order.totalAmount)}</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <StudentLayout title="Pesanan Saya">
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold mb-2">Pesanan Saya</h2>
          <p className="text-muted-foreground">Lacak status pesanan Anda</p>
        </div>

        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "active" | "history")}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="active">Aktif {activeOrders.length > 0 && `(${activeOrders.length})`}</TabsTrigger>
            <TabsTrigger value="history">Riwayat</TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="space-y-4 mt-6">
            {activeOrders.length === 0 ? (
              <div className="flex flex-col items-center justify-center min-h-[40vh] text-center">
                <Receipt className="h-24 w-24 text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold mb-2">Tidak Ada Pesanan Aktif</h3>
                <p className="text-muted-foreground">Pesanan aktif Anda akan muncul di sini</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {activeOrders.map((order) => (
                  <OrderCard key={order.id} order={order} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="history" className="space-y-4 mt-6">
            {historyOrders.length === 0 ? (
              <div className="flex flex-col items-center justify-center min-h-[40vh] text-center">
                <Receipt className="h-24 w-24 text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold mb-2">Belum Ada Riwayat</h3>
                <p className="text-muted-foreground">Riwayat pesanan Anda akan muncul di sini</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {historyOrders.map((order) => (
                  <OrderCard key={order.id} order={order} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </StudentLayout>
  )
}
