"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { StudentLayout } from "@/components/student-layout"
import { useCart } from "@/contexts/cart-context"
import { useAuth } from "@/contexts/auth-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { useToast } from "@/hooks/use-toast"
import { Loader2, Wallet, CreditCard, ShoppingBag } from "lucide-react"
import { PaymentDialog } from "@/components/payment-dialog"
import { saveOrder, generateOrderNumber } from "@/lib/orders"
import type { Order } from "@/lib/types"

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart()
  const { user } = useAuth()
  const router = useRouter()
  const { toast } = useToast()
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "online">("cash")
  const [isProcessing, setIsProcessing] = useState(false)
  const [showPaymentDialog, setShowPaymentDialog] = useState(false)
  const [pendingOrder, setPendingOrder] = useState<Order | null>(null)

  useEffect(() => {
    console.log("[v0] Checkout page - items:", items.length, "total:", totalPrice)
    if (items.length === 0) {
      router.push("/cart")
    }
  }, [items, router, totalPrice])

  useEffect(() => {
    if (!user) {
      toast({
        title: "Login diperlukan",
        description: "Silakan login terlebih dahulu untuk melanjutkan",
        variant: "destructive",
      })
      router.push("/login")
    }
  }, [user, router, toast])

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price)
  }

  const handlePlaceOrder = async () => {
    if (!user) {
      toast({
        title: "Login diperlukan",
        description: "Silakan login terlebih dahulu",
        variant: "destructive",
      })
      router.push("/login")
      return
    }

    console.log("[v0] Placing order - payment method:", paymentMethod)
    setIsProcessing(true)

    try {
      const orderNumber = generateOrderNumber()
      console.log("[v0] Generated order number:", orderNumber)

      const order: Order = {
        id: Date.now().toString(),
        orderNumber,
        userId: user.id,
        userName: user.name,
        items: items.map((item) => ({
          menuItemId: item.menuItem.id,
          menuItemName: item.menuItem.name,
          quantity: item.quantity,
          price: item.menuItem.price,
        })),
        totalAmount: totalPrice,
        status: "pending",
        paymentMethod,
        paymentStatus: "pending",
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      if (paymentMethod === "online") {
        console.log("[v0] Opening payment dialog for online payment")
        setPendingOrder(order)
        setShowPaymentDialog(true)
        setIsProcessing(false)
      } else {
        console.log("[v0] Saving cash payment order")
        saveOrder(order)
        clearCart()
        toast({
          title: "Pesanan berhasil dibuat!",
          description: `Nomor pesanan Anda: ${orderNumber}`,
        })
        router.push(`/order-success/${order.id}`)
      }
    } catch (error) {
      console.error("[v0] Order error:", error)
      toast({
        title: "Gagal membuat pesanan",
        description: "Terjadi kesalahan, silakan coba lagi",
        variant: "destructive",
      })
      setIsProcessing(false)
    }
  }

  const handlePaymentSuccess = () => {
    console.log("[v0] Payment successful, completing order")
    if (pendingOrder) {
      const completedOrder = {
        ...pendingOrder,
        paymentStatus: "paid" as const,
        status: "paid" as const,
      }
      console.log("[v0] Saving completed order:", completedOrder.orderNumber)
      saveOrder(completedOrder)
      clearCart()
      setShowPaymentDialog(false)
      setPendingOrder(null)
      toast({
        title: "Pesanan berhasil!",
        description: `Nomor pesanan: ${completedOrder.orderNumber}`,
      })
      router.push(`/order-success/${completedOrder.id}`)
    }
  }

  const handlePaymentCancel = () => {
    console.log("[v0] Payment cancelled")
    setShowPaymentDialog(false)
    setPendingOrder(null)
    setIsProcessing(false)
  }

  if (items.length === 0 || !user) {
    return null
  }

  return (
    <StudentLayout title="Checkout">
      <div className="max-w-2xl mx-auto space-y-4 sm:space-y-6 pb-6 sm:pb-8 px-4 sm:px-0">
        <div className="flex items-center gap-3">
          <div className="bg-orange-100 rounded-lg p-2">
            <ShoppingBag className="h-5 w-5 sm:h-6 sm:w-6 text-orange-600" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl sm:text-2xl font-bold">Checkout</h2>
            <p className="text-sm text-muted-foreground truncate">Konfirmasi pesanan Anda</p>
          </div>
        </div>

        <Card>
          <CardHeader className="pb-3 sm:pb-4">
            <CardTitle className="flex items-center justify-between text-base sm:text-lg">
              <span>Ringkasan Pesanan</span>
              <span className="text-sm font-normal text-muted-foreground">{items.length} item</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 sm:space-y-4">
            <div className="space-y-2 sm:space-y-3">
              {items.map((item) => (
                <div key={item.menuItem.id} className="flex justify-between items-start gap-3 sm:gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm sm:text-base truncate">{item.menuItem.name}</p>
                    <p className="text-xs sm:text-sm text-muted-foreground">
                      {item.quantity} x {formatPrice(item.menuItem.price)}
                    </p>
                  </div>
                  <p className="font-semibold whitespace-nowrap text-sm sm:text-base">
                    {formatPrice(item.menuItem.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>
            <Separator />
            <div className="flex justify-between items-center pt-1 sm:pt-2">
              <span className="text-base sm:text-lg font-semibold">Total</span>
              <span className="text-xl sm:text-2xl font-bold text-orange-600">{formatPrice(totalPrice)}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3 sm:pb-4">
            <CardTitle className="text-base sm:text-lg">Metode Pembayaran</CardTitle>
          </CardHeader>
          <CardContent>
            <RadioGroup value={paymentMethod} onValueChange={(value) => setPaymentMethod(value as "cash" | "online")}>
              <div className="space-y-2 sm:space-y-3">
                <div
                  className={`flex items-center space-x-3 rounded-lg border-2 p-3 sm:p-4 cursor-pointer transition-all ${
                    paymentMethod === "cash"
                      ? "border-orange-500 bg-orange-50"
                      : "border-border hover:border-orange-200"
                  }`}
                  onClick={() => setPaymentMethod("cash")}
                >
                  <RadioGroupItem value="cash" id="cash" className="flex-shrink-0" />
                  <Label htmlFor="cash" className="flex items-center gap-2 sm:gap-3 cursor-pointer flex-1 min-w-0">
                    <div className="bg-green-100 rounded-lg p-1.5 sm:p-2 flex-shrink-0">
                      <Wallet className="h-4 w-4 sm:h-5 sm:w-5 text-green-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm sm:text-base">Bayar di Kantin</p>
                      <p className="text-xs sm:text-sm text-muted-foreground">Bayar tunai saat ambil pesanan</p>
                    </div>
                  </Label>
                </div>

                <div
                  className={`flex items-center space-x-3 rounded-lg border-2 p-3 sm:p-4 cursor-pointer transition-all ${
                    paymentMethod === "online"
                      ? "border-orange-500 bg-orange-50"
                      : "border-border hover:border-orange-200"
                  }`}
                  onClick={() => setPaymentMethod("online")}
                >
                  <RadioGroupItem value="online" id="online" className="flex-shrink-0" />
                  <Label htmlFor="online" className="flex items-center gap-2 sm:gap-3 cursor-pointer flex-1 min-w-0">
                    <div className="bg-blue-100 rounded-lg p-1.5 sm:p-2 flex-shrink-0">
                      <CreditCard className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm sm:text-base">Kartu Kredit/Debit</p>
                      <p className="text-xs sm:text-sm text-muted-foreground">Bayar online dengan kartu</p>
                    </div>
                  </Label>
                </div>
              </div>
            </RadioGroup>
          </CardContent>
        </Card>

        <Button
          className="w-full bg-orange-500 hover:bg-orange-600 h-12 sm:h-12 text-sm sm:text-base font-semibold"
          size="lg"
          onClick={handlePlaceOrder}
          disabled={isProcessing}
        >
          {isProcessing ? (
            <>
              <Loader2 className="h-4 w-4 sm:h-5 sm:w-5 mr-2 animate-spin" />
              Memproses...
            </>
          ) : (
            <span className="truncate">
              {paymentMethod === "cash" ? "Buat Pesanan" : "Lanjut Pembayaran"} - {formatPrice(totalPrice)}
            </span>
          )}
        </Button>
      </div>

      <PaymentDialog
        open={showPaymentDialog}
        onOpenChange={setShowPaymentDialog}
        amount={totalPrice}
        onSuccess={handlePaymentSuccess}
        onCancel={handlePaymentCancel}
      />
    </StudentLayout>
  )
}
