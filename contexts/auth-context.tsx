"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import type { User } from "@/lib/types"
import { getUser, saveUser, clearUser } from "@/lib/auth"
import { authenticateUser, registerUser } from "@/lib/mock-data"

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<boolean>
  register: (email: string, password: string, name: string, studentId: string) => Promise<boolean>
  logout: () => void
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const storedUser = getUser()
    setUser(storedUser)
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    console.log("[v0] AuthContext - login called with email:", email)
    const authenticatedUser = authenticateUser(email, password)
    console.log("[v0] AuthContext - authentication result:", authenticatedUser ? "success" : "failed")
    if (authenticatedUser) {
      saveUser(authenticatedUser)
      setUser(authenticatedUser)
      console.log("[v0] AuthContext - user saved and state updated")
      return true
    }
    return false
  }

  const register = async (email: string, password: string, name: string, studentId: string): Promise<boolean> => {
    const newUser = registerUser(email, password, name, studentId)
    if (newUser) {
      saveUser(newUser)
      setUser(newUser)
      return true
    }
    return false
  }

  const logout = () => {
    clearUser()
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, login, register, logout, isLoading }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
