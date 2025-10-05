"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { AdminLayout } from "@/components/admin-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, User } from "lucide-react"
import { getOrderById, updateOrderStatus } from "@/lib/orders"
import { useToast } from "@/hooks/use-toast"
import type { Order } from "@/lib/types"

export default function AdminOrderDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const [order, setOrder] = useState<Order | null>(null)
  const [isUpdating, setIsUpdating] = useState(false)

  useEffect(() => {
    loadOrder()
  }, [params])

  const loadOrder = () => {
    const orderId = params.orderId as string
    const foundOrder = getOrderById(orderId)
    if (foundOrder) {
      setOrder(foundOrder)
    } else {
      router.push("/admin/orders")
    }
  }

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

  const handleStatusUpdate = async (newStatus: Order["status"]) => {
    if (!order) return

    setIsUpdating(true)
    try {
      // Auto-update payment status when marking as paid or processing
      let newPaymentStatus = order.paymentStatus
      if (newStatus === "paid" || newStatus === "processing") {
        newPaymentStatus = "paid"
      }

      updateOrderStatus(order.id, newStatus, newPaymentStatus)
      loadOrder()
      toast({
        title: "Status diperbarui",
        description: `Pesanan ${order.orderNumber} telah diperbarui`,
      })
    } catch (error) {
      toast({
        title: "Gagal memperbarui status",
        description: "Terjadi kesalahan, silakan coba lagi",
        variant: "destructive",
      })
    } finally {
      setIsUpdating(false)
    }
  }

  const handlePaymentStatusUpdate = async (newPaymentStatus: Order["paymentStatus"]) => {
    if (!order) return

    setIsUpdating(true)
    try {
      updateOrderStatus(order.id, order.status, newPaymentStatus)
      loadOrder()
      toast({
        title: "Status pembayaran diperbarui",
        description: `Pembayaran ${order.orderNumber} telah diperbarui`,
      })
    } catch (error) {
      toast({
        title: "Gagal memperbarui status pembayaran",
        description: "Terjadi kesalahan, silakan coba lagi",
        variant: "destructive",
      })
    } finally {
      setIsUpdating(false)
    }
  }

  if (!order) {
    return null
  }

  const statusBadge = getStatusBadge(order.status)

  return (
    <AdminLayout title="Detail Pesanan">
      <div className="max-w-4xl space-y-6">
        <Button variant="ghost" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Kembali
        </Button>

        <div className="grid gap-6 md:grid-cols-3">
          <Card className="md:col-span-2">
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
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Informasi Pelanggan</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Nama</p>
                    <p className="font-medium">{order.userName}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Status Pesanan</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Status Pesanan</label>
                  <Select value={order.status} onValueChange={handleStatusUpdate} disabled={isUpdating}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Menunggu</SelectItem>
                      <SelectItem value="paid">Dibayar</SelectItem>
                      <SelectItem value="processing">Diproses</SelectItem>
                      <SelectItem value="ready">Siap Diambil</SelectItem>
                      <SelectItem value="completed">Selesai</SelectItem>
                      <SelectItem value="cancelled">Dibatalkan</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Status Pembayaran</label>
                  <Select value={order.paymentStatus} onValueChange={handlePaymentStatusUpdate} disabled={isUpdating}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Belum Dibayar</SelectItem>
                      <SelectItem value="paid">Lunas</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="pt-2">
                  <p className="text-sm text-muted-foreground mb-1">Metode Pembayaran</p>
                  <p className="font-medium capitalize">
                    {order.paymentMethod === "cash" ? "Bayar di Kantin" : "Online"}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Aksi Cepat</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {order.status === "paid" && (
                  <Button
                    className="w-full bg-orange-500 hover:bg-orange-600"
                    onClick={() => handleStatusUpdate("processing")}
                    disabled={isUpdating}
                  >
                    Mulai Proses
                  </Button>
                )}
                {order.status === "processing" && (
                  <Button
                    className="w-full bg-orange-500 hover:bg-orange-600"
                    onClick={() => handleStatusUpdate("ready")}
                    disabled={isUpdating}
                  >
                    Tandai Siap Diambil
                  </Button>
                )}
                {order.status === "ready" && (
                  <Button
                    className="w-full bg-green-600 hover:bg-green-700"
                    onClick={() => handleStatusUpdate("completed")}
                    disabled={isUpdating}
                  >
                    Selesaikan Pesanan
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
