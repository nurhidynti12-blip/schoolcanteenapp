"use client"

import Image from "next/image"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import type { MenuItem } from "@/lib/types"
import { useCart } from "@/contexts/cart-context"
import { useToast } from "@/hooks/use-toast"
import { Plus } from "lucide-react"

interface MenuCardProps {
  item: MenuItem
}

export function MenuCard({ item }: MenuCardProps) {
  const { addItem, items } = useCart()
  const { toast } = useToast()

  const itemInCart = items.find((cartItem) => cartItem.menuItem.id === item.id)
  const quantityInCart = itemInCart?.quantity || 0

  const handleAddToCart = () => {
    console.log("[v0] Adding item to cart:", item.name)
    try {
      addItem(item)
      console.log("[v0] Item added successfully")
      toast({
        title: "Ditambahkan ke keranjang",
        description: `${item.name} berhasil ditambahkan`,
      })
    } catch (error) {
      console.error("[v0] Error adding to cart:", error)
      toast({
        title: "Gagal menambahkan",
        description: "Terjadi kesalahan, silakan coba lagi",
        variant: "destructive",
      })
    }
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price)
  }

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      <div className="relative aspect-square">
        <Image
          src={item.image || `/placeholder.svg?height=300&width=300&query=${encodeURIComponent(item.name)}`}
          alt={item.name}
          fill
          className="object-cover"
        />
        {!item.available && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <Badge variant="destructive">Habis</Badge>
          </div>
        )}
        {quantityInCart > 0 && (
          <div className="absolute top-2 right-2">
            <Badge className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-2 py-1">
              {quantityInCart}x
            </Badge>
          </div>
        )}
      </div>
      <CardContent className="p-4">
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-lg leading-tight">{item.name}</h3>
            <Badge variant="secondary" className="shrink-0 text-xs">
              {item.category}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground line-clamp-2">{item.description}</p>
          <p className="text-lg font-bold text-orange-600">{formatPrice(item.price)}</p>
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Button
          onClick={handleAddToCart}
          disabled={!item.available}
          className="w-full bg-orange-500 hover:bg-orange-600 relative"
        >
          <Plus className="h-4 w-4 mr-2" />
          Tambah ke Keranjang
          {quantityInCart > 0 && (
            <Badge className="ml-2 bg-white text-orange-600 hover:bg-white font-bold">{quantityInCart}</Badge>
          )}
        </Button>
      </CardFooter>
    </Card>
  )
}
