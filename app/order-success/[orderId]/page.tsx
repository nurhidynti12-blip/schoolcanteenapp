"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { StudentLayout } from "@/components/student-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle2, Clock } from "lucide-react"
import { getOrderById } from "@/lib/orders"
import type { Order } from "@/lib/types"

export default function OrderSuccessPage() {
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

  if (!order) {
    return null
  }

  const statusBadge = getStatusBadge(order.status)

  return (
    <StudentLayout title="Pesanan Berhasil">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="rounded-full bg-green-100 p-4">
              <CheckCircle2 className="h-16 w-16 text-green-600" />
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-bold mb-2">Pesanan Berhasil Dibuat!</h2>
            <p className="text-muted-foreground">Terima kasih atas pesanan Anda</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Detail Pesanan</CardTitle>
              <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Nomor Pesanan</p>
                <p className="font-semibold text-lg">{order.orderNumber}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Waktu Pemesanan</p>
                <p className="font-medium">{new Date(order.createdAt).toLocaleString("id-ID")}</p>
              </div>
            </div>

            <div className="space-y-2 pt-4 border-t">
              <p className="font-semibold">Item Pesanan:</p>
              {order.items.map((item, index) => (
                <div key={index} className="flex justify-between text-sm">
                  <span>
                    {item.quantity}x {item.menuItemName}
                  </span>
                  <span>{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center pt-4 border-t">
              <span className="font-semibold">Total</span>
              <span className="font-bold text-lg text-orange-600">{formatPrice(order.totalAmount)}</span>
            </div>

            <div className="pt-4 border-t">
              <p className="text-sm text-muted-foreground">Metode Pembayaran</p>
              <p className="font-medium capitalize">{order.paymentMethod === "cash" ? "Bayar di Kantin" : "Online"}</p>
            </div>
          </CardContent>
        </Card>

        {order.paymentMethod === "cash" && order.paymentStatus === "pending" && (
          <Card className="bg-orange-50 border-orange-200">
            <CardContent className="p-4 flex items-start gap-3">
              <Clock className="h-5 w-5 text-orange-600 mt-0.5" />
              <div>
                <p className="font-semibold text-orange-900">Bayar di Kantin</p>
                <p className="text-sm text-orange-800">
                  Tunjukkan nomor pesanan ini saat mengambil makanan dan lakukan pembayaran di kasir
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="flex gap-3">
          <Button variant="outline" className="flex-1 bg-transparent" onClick={() => router.push("/orders")}>
            Lihat Pesanan
          </Button>
          <Button className="flex-1 bg-orange-500 hover:bg-orange-600" onClick={() => router.push("/menu")}>
            Pesan Lagi
          </Button>
        </div>
      </div>
    </StudentLayout>
  )
}
