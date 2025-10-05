"use client"

import type React from "react"
import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { CreditCard, Lock, Loader2, CheckCircle2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface PaymentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  amount: number
  onSuccess: () => void
  onCancel: () => void
}

export function PaymentDialog({ open, onOpenChange, amount, onSuccess, onCancel }: PaymentDialogProps) {
  const { toast } = useToast()
  const [isProcessing, setIsProcessing] = useState(false)
  const [cardNumber, setCardNumber] = useState("")
  const [cardName, setCardName] = useState("")
  const [expiryDate, setExpiryDate] = useState("")
  const [cvv, setCvv] = useState("")

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price)
  }

  const formatCardNumber = (value: string) => {
    const cleaned = value.replace(/\D/g, "")
    const limited = cleaned.slice(0, 16)
    const formatted = limited.match(/.{1,4}/g)?.join(" ") || limited
    return formatted
  }

  const formatExpiryDate = (value: string) => {
    const cleaned = value.replace(/\D/g, "")
    const limited = cleaned.slice(0, 4)
    if (limited.length >= 2) {
      return `${limited.slice(0, 2)}/${limited.slice(2)}`
    }
    return limited
  }

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCardNumber(e.target.value)
    setCardNumber(formatted)
  }

  const handleExpiryDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatExpiryDate(e.target.value)
    setExpiryDate(formatted)
  }

  const handleCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleaned = e.target.value.replace(/\D/g, "")
    setCvv(cleaned.slice(0, 4))
  }

  const validateForm = () => {
    const cardDigits = cardNumber.replace(/\s/g, "")

    if (!cardNumber || cardDigits.length < 13) {
      toast({
        title: "Nomor kartu tidak lengkap",
        description: "Masukkan minimal 13 digit nomor kartu",
        variant: "destructive",
      })
      return false
    }

    if (!cardName || cardName.trim().length < 2) {
      toast({
        title: "Nama tidak valid",
        description: "Masukkan nama pemegang kartu",
        variant: "destructive",
      })
      return false
    }

    if (!expiryDate || expiryDate.length < 4) {
      toast({
        title: "Tanggal kadaluarsa tidak lengkap",
        description: "Masukkan tanggal dalam format MM/YY",
        variant: "destructive",
      })
      return false
    }

    if (!cvv || cvv.length < 3) {
      toast({
        title: "CVV tidak lengkap",
        description: "Masukkan minimal 3 digit CVV",
        variant: "destructive",
      })
      return false
    }

    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    console.log("[v0] Payment form submitted")

    if (!validateForm()) {
      console.log("[v0] Payment validation failed")
      return
    }

    setIsProcessing(true)
    console.log("[v0] Processing payment...")

    await new Promise((resolve) => setTimeout(resolve, 1500))

    console.log("[v0] Payment successful")
    setIsProcessing(false)

    toast({
      title: "Pembayaran berhasil!",
      description: "Transaksi Anda telah diproses",
    })

    setCardNumber("")
    setCardName("")
    setExpiryDate("")
    setCvv("")

    onSuccess()
  }

  const handleCancel = () => {
    console.log("[v0] Payment cancelled")
    setCardNumber("")
    setCardName("")
    setExpiryDate("")
    setCvv("")
    onCancel()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto p-4 sm:p-6">
        <DialogHeader className="space-y-2">
          <DialogTitle className="flex items-center gap-2 text-lg sm:text-xl">
            <CreditCard className="h-5 w-5 sm:h-6 sm:w-6 text-orange-500" />
            Pembayaran Kartu
          </DialogTitle>
          <DialogDescription className="text-sm">
            Masukkan informasi kartu untuk menyelesaikan pembayaran
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
          <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-4 sm:p-6 text-white shadow-lg">
            <div className="flex justify-between items-start mb-4 sm:mb-6">
              <div className="bg-white/20 rounded-lg p-1.5 sm:p-2">
                <CreditCard className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <div className="flex items-center gap-1 text-xs bg-white/20 rounded-full px-2 sm:px-3 py-1">
                <Lock className="h-3 w-3" />
                <span>Aman</span>
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-xs sm:text-sm opacity-90 font-medium">Total Pembayaran</p>
              <p className="text-2xl sm:text-3xl font-bold tracking-tight">{formatPrice(amount)}</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cardNumber" className="text-sm font-medium">
                Nomor Kartu
              </Label>
              <div className="relative">
                <Input
                  id="cardNumber"
                  placeholder="1234 5678 9012 3456"
                  value={cardNumber}
                  onChange={handleCardNumberChange}
                  maxLength={19}
                  className="pl-10 h-11 text-base"
                  required
                />
                <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="cardName" className="text-sm font-medium">
                Nama Pemegang Kartu
              </Label>
              <Input
                id="cardName"
                placeholder="NAMA SESUAI KARTU"
                value={cardName}
                onChange={(e) => setCardName(e.target.value.toUpperCase())}
                className="h-11 text-base"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <div className="space-y-2">
                <Label htmlFor="expiryDate" className="text-sm font-medium">
                  Berlaku Hingga
                </Label>
                <Input
                  id="expiryDate"
                  placeholder="MM/YY"
                  value={expiryDate}
                  onChange={handleExpiryDateChange}
                  maxLength={5}
                  className="h-11 text-base"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cvv" className="text-sm font-medium">
                  CVV
                </Label>
                <Input
                  id="cvv"
                  type="password"
                  placeholder="123"
                  value={cvv}
                  onChange={handleCvvChange}
                  maxLength={4}
                  className="h-11 text-base"
                  required
                />
              </div>
            </div>
          </div>

          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
            <div className="flex items-start gap-2">
              <div className="bg-green-100 rounded-full p-1 mt-0.5 flex-shrink-0">
                <CheckCircle2 className="h-3 w-3 text-green-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-green-900 mb-0.5">Pembayaran Aman</p>
                <p className="text-xs text-green-700 leading-relaxed">
                  Informasi kartu dilindungi dengan enkripsi. Mode demo untuk pengujian.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={isProcessing}
              className="w-full sm:flex-1 h-11 order-2 sm:order-1 bg-transparent"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={isProcessing}
              className="w-full sm:flex-1 h-11 bg-orange-500 hover:bg-orange-600 font-semibold order-1 sm:order-2"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Memproses...
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4 mr-2" />
                  Bayar Sekarang
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
