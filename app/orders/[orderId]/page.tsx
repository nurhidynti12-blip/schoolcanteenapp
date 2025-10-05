"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { StudentLayout } from "@/components/student-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { ArrowLeft, Clock, CheckCircle2, Package, UtensilsCrossed } from "lucide-react"
import { getOrderById } from "@/lib/orders"
import type { Order } from "@/lib/types"

export default function OrderDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [order, setOrder] = useState<Order | null>(null)

  useEffect(() => {
    const orderId = params.orderId as string
    const foundOrder = getOrderById(orderId)
    if (foundOrder) {
      setOrder(foundOrder)
    } else {
      router.push("/orders")
    }
  }, [params, router])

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

  const getStatusTimeline = (status: Order["status"]) => {
    const allStatuses = [
      { key: "pending", label: "Pesanan Dibuat", icon: Clock },
      { key: "paid", label: "Pembayaran Diterima", icon: CheckCircle2 },
      { key: "processing", label: "Sedang Diproses", icon: Package },
      { key: "ready", label: "Siap Diambil", icon: UtensilsCrossed },
      { key: "completed", label: "Selesai", icon: CheckCircle2 },
    ]

    const statusOrder = ["pending", "paid", "processing", "ready", "completed"]
    const currentIndex = statusOrder.indexOf(status)

    return allStatuses.map((s, index) => ({
      ...s,
      completed: index <= currentIndex,
      active: index === currentIndex,
    }))
  }

  if (!order) {
    return null
  }

  const statusBadge = getStatusBadge(order.status)
  const timeline = getStatusTimeline(order.status)

  return (
    <StudentLayout title="Detail Pesanan">
      <div className="max-w-2xl mx-auto space-y-6">
        <Button variant="ghost" onClick={() => router.back()} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Kembali
        </Button>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl">{order.orderNumber}</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  {new Date(order.createdAt).toLocaleString("id-ID")}
                </p>
              </div>
              <Badge variant={statusBadge.variant} className="text-sm px-3 py-1">
                {statusBadge.label}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {order.status !== "cancelled" && (
              <div className="space-y-4">
                <p className="font-semibold">Status Pesanan</p>
                <div className="space-y-4">
                  {timeline.map((step, index) => {
                    const Icon = step.icon
                    return (
                      <div key={step.key} className="flex items-start gap-4">
                        <div className="flex flex-col items-center">
                          <div
                            className={`flex h-10 w-10 items-center justify-center rounded-full ${
                              step.completed
                                ? "bg-orange-500 text-white"
                                : step.active
                                  ? "bg-orange-100 text-orange-600 border-2 border-orange-500"
                                  : "bg-muted text-muted-foreground"
                            }`}
                          >
                            <Icon className="h-5 w-5" />
                          </div>
                          {index < timeline.length - 1 && (
                            <div className={`w-0.5 h-12 ${step.completed ? "bg-orange-500" : "bg-muted"}`} />
                          )}
                        </div>
                        <div className="flex-1 pt-2">
                          <p
                            className={`font-medium ${step.completed || step.active ? "text-foreground" : "text-muted-foreground"}`}
                          >
                            {step.label}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            <Separator />

            <div className="space-y-3">
              <p className="font-semibold">Item Pesanan</p>
              {order.items.map((item, index) => (
                <div key={index} className="flex justify-between items-center">
                  <div>
                    <p className="font-medium">{item.menuItemName}</p>
                    <p className="text-sm text-muted-foreground">
                      {item.quantity} x {formatPrice(item.price)}
                    </p>
                  </div>
                  <p className="font-semibold">{formatPrice(item.price * item.quantity)}</p>
                </div>
              ))}
            </div>

            <Separator />

            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatPrice(order.totalAmount)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span className="text-orange-600">{formatPrice(order.totalAmount)}</span>
              </div>
            </div>

            <Separator />

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Metode Pembayaran</span>
                <span className="font-medium capitalize">
                  {order.paymentMethod === "cash" ? "Bayar di Kantin" : "Online"}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Status Pembayaran</span>
                <Badge variant={order.paymentStatus === "paid" ? "default" : "secondary"}>
                  {order.paymentStatus === "paid" ? "Lunas" : "Belum Dibayar"}
                </Badge>
              </div>
            </div>

            {order.status === "ready" && (
              <Card className="bg-orange-50 border-orange-200">
                <CardContent className="p-4">
                  <p className="font-semibold text-orange-900 mb-1">Pesanan Siap Diambil!</p>
                  <p className="text-sm text-orange-800">
                    Silakan ambil pesanan Anda di kantin dengan menunjukkan nomor pesanan ini
                  </p>
                </CardContent>
              </Card>
            )}
          </CardContent>
        </Card>
      </div>
    </StudentLayout>
  )
}
