"use client"

import type React from "react"
import { useAuth } from "@/contexts/auth-context"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { BottomNav } from "./bottom-nav"
import { Button } from "@/components/ui/button"
import { LogOut } from "lucide-react"
import Image from "next/image"

interface StudentLayoutProps {
  children: React.ReactNode
  title?: string
}

export function StudentLayout({ children, title }: StudentLayoutProps) {
  const { user, logout } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!user || user.role !== "student") {
      router.push("/login")
    }
  }, [user, router])

  const handleLogout = () => {
    logout()
    router.push("/login")
  }

  if (!user || user.role !== "student") {
    return null
  }

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <header className="sticky top-0 z-40 bg-card border-b border-border">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative h-10 w-10 shrink-0">
              <Image src="/warmindo-boga-logo.png" alt="Warmindo Boga" fill className="object-contain" />
            </div>
            <div>
              <h1 className="font-bold text-base">{title || "Warmindo Boga"}</h1>
              <p className="text-xs text-muted-foreground">{user.name}</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={handleLogout} className="hidden md:flex">
            <LogOut className="h-5 w-5" />
          </Button>
        </div>
      </header>
      <main className="container mx-auto px-4 py-6">{children}</main>
      <BottomNav />
    </div>
  )
}
