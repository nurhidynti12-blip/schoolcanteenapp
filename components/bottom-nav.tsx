"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, ShoppingCart, Receipt, User } from "lucide-react"
import { cn } from "@/lib/utils"
import { useCart } from "@/contexts/cart-context"
import { Badge } from "@/components/ui/badge"
import { useEffect } from "react"

export function BottomNav() {
  const pathname = usePathname()
  const { totalItems } = useCart()

  useEffect(() => {
    console.log("[v0] BottomNav - totalItems updated:", totalItems)
  }, [totalItems])

  const navItems = [
    { href: "/menu", label: "Menu", icon: Home },
    { href: "/cart", label: "Keranjang", icon: ShoppingCart, badge: totalItems },
    { href: "/orders", label: "Pesanan", icon: Receipt },
    { href: "/profile", label: "Profil", icon: User },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border md:hidden">
      <div className="flex items-center justify-around h-16">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center flex-1 h-full gap-1 relative",
                isActive ? "text-orange-600" : "text-muted-foreground",
              )}
            >
              <div className="relative">
                <Icon className="h-5 w-5" />
                {item.badge && item.badge > 0 ? (
                  <Badge className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs bg-orange-600">
                    {item.badge}
                  </Badge>
                ) : null}
              </div>
              <span className="text-xs font-medium">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
