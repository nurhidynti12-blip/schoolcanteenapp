"use client"

import { StudentLayout } from "@/components/student-layout"
import { useCart } from "@/contexts/cart-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function CartPage() {
  const { items, updateQuantity, removeItem, totalPrice, totalItems } = useCart()
  const router = useRouter()

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price)
  }

  const handleCheckout = () => {
    console.log("[v0] Navigating to checkout with items:", items.length)
    router.push("/checkout")
  }

  if (items.length === 0) {
    return (
      <StudentLayout title="Keranjang">
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
          <ShoppingBag className="h-24 w-24 text-muted-foreground mb-4" />
          <h2 className="text-2xl font-bold mb-2">Keranjang Kosong</h2>
          <p className="text-muted-foreground mb-6">Belum ada item di keranjang Anda</p>
          <Button asChild className="bg-orange-500 hover:bg-orange-600">
            <Link href="/menu">Lihat Menu</Link>
          </Button>
        </div>
      </StudentLayout>
    )
  }

  return (
    <StudentLayout title="Keranjang">
      <div className="space-y-6 max-w-2xl mx-auto pb-32">
        <div>
          <h2 className="text-2xl font-bold mb-2">Keranjang Belanja</h2>
          <p className="text-muted-foreground">{totalItems} item dalam keranjang</p>
        </div>

        <div className="space-y-4">
          {items.map((item) => (
            <Card key={item.menuItem.id}>
              <CardContent className="p-4">
                <div className="flex gap-4">
                  <div className="relative h-20 w-20 shrink-0 rounded-md overflow-hidden">
                    <Image
                      src={
                        item.menuItem.image ||
                        `/placeholder.svg?height=80&width=80&query=${encodeURIComponent(item.menuItem.name) || "/placeholder.svg"}`
                      }
                      alt={item.menuItem.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold truncate">{item.menuItem.name}</h3>
                    <p className="text-sm text-orange-600 font-semibold">{formatPrice(item.menuItem.price)}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8 bg-transparent"
                        onClick={() => updateQuantity(item.menuItem.id, item.quantity - 1)}
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="w-8 text-center font-semibold">{item.quantity}</span>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8 bg-transparent"
                        onClick={() => updateQuantity(item.menuItem.id, item.quantity + 1)}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 ml-auto text-destructive"
                        onClick={() => removeItem(item.menuItem.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="fixed bottom-20 left-0 right-0 p-4 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-t md:bottom-0 z-40">
          <div className="max-w-2xl mx-auto space-y-4">
            <div className="flex items-center justify-between text-lg">
              <span className="font-semibold">Total Pembayaran</span>
              <span className="font-bold text-orange-600 text-xl">{formatPrice(totalPrice)}</span>
            </div>
            <Button
              className="w-full bg-orange-500 hover:bg-orange-600 h-12 text-base font-semibold"
              onClick={handleCheckout}
            >
              Lanjut ke Pembayaran
            </Button>
          </div>
        </div>
      </div>
    </StudentLayout>
  )
}
