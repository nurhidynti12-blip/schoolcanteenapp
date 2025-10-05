"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { Loader2 } from "lucide-react"

export default function HomePage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    console.log("[v0] HomePage - isLoading:", isLoading, "user:", user?.email, "role:", user?.role)
    if (!isLoading) {
      if (!user) {
        console.log("[v0] HomePage - No user, redirecting to login")
        router.push("/login")
      } else if (user.role === "admin") {
        console.log("[v0] HomePage - Admin user, redirecting to admin")
        router.push("/admin")
      } else {
        console.log("[v0] HomePage - Student user, redirecting to menu")
        router.push("/menu")
      }
    }
  }, [user, isLoading, router])

  return (
    <div className="flex min-h-screen items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  )
}
