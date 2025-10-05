"use client"

import { useState, useEffect } from "react"
import { StudentLayout } from "@/components/student-layout"
import { MenuCard } from "@/components/menu-card"
import { MOCK_MENU_ITEMS } from "@/lib/mock-data"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useCart } from "@/contexts/cart-context"
import { Button } from "@/components/ui/button"
import { ShoppingCart } from "lucide-react"
import { useRouter } from "next/navigation"

export default function MenuPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("Semua")
  const { totalItems, totalPrice } = useCart()
  const router = useRouter()

  useEffect(() => {
    console.log("[v0] MenuPage mounted")
    console.log("[v0] Total menu items:", MOCK_MENU_ITEMS.length)
  }, [])

  const categories = ["Semua", ...Array.from(new Set(MOCK_MENU_ITEMS.map((item) => item.category)))]

  const filteredItems =
    selectedCategory === "Semua"
      ? MOCK_MENU_ITEMS
      : MOCK_MENU_ITEMS.filter((item) => item.category === selectedCategory)

  useEffect(() => {
    console.log("[v0] Filtered items count:", filteredItems.length, "Category:", selectedCategory)
  }, [filteredItems.length, selectedCategory])

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price)
  }

  return (
    <StudentLayout title="Menu Warmindo">
      <div className="space-y-6 pb-24">
        <div>
          <h2 className="text-2xl font-bold mb-2">Menu Indomie Kami</h2>
          <p className="text-muted-foreground">Pilih varian Indomie dan topping favoritmu</p>
        </div>

        <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="w-full">
          <TabsList className="w-full justify-start overflow-x-auto flex-nowrap">
            {categories.map((category) => (
              <TabsTrigger key={category} value={category} className="whitespace-nowrap">
                {category}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredItems.map((item) => (
            <MenuCard key={item.id} item={item} />
          ))}
        </div>
      </div>

      {totalItems > 0 && (
        <div className="fixed bottom-20 left-0 right-0 p-4 md:bottom-4 z-40">
          <div className="max-w-md mx-auto">
            <Button
              onClick={() => router.push("/cart")}
              className="w-full bg-orange-500 hover:bg-orange-600 shadow-lg h-auto min-h-[56px] py-3 px-4 text-base font-semibold"
              size="lg"
            >
              <div className="flex items-center justify-center gap-2 w-full">
                <ShoppingCart className="h-5 w-5 flex-shrink-0" />
                <span className="truncate">
                  Lihat Keranjang ({totalItems}) • {formatPrice(totalPrice)}
                </span>
              </div>
            </Button>
          </div>
        </div>
      )}
    </StudentLayout>
  )
}
