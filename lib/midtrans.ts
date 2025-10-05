declare global {
  interface Window {
    snap?: {
      pay: (token: string, options: MidtransOptions) => void
    }
  }
}

interface MidtransOptions {
  onSuccess?: (result: unknown) => void
  onPending?: (result: unknown) => void
  onError?: (result: unknown) => void
  onClose?: () => void
}

export function loadMidtransScript(clientKey: string): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Cannot load Midtrans script on server"))
  }

  return new Promise((resolve, reject) => {
    if (window.snap) {
      console.log("[v0] Midtrans Snap already loaded")
      resolve()
      return
    }

    const existingScript = document.querySelector('script[src*="snap.js"]')
    if (existingScript) {
      console.log("[v0] Midtrans script tag already exists, waiting for load")
      existingScript.addEventListener("load", () => resolve())
      existingScript.addEventListener("error", () => reject(new Error("Failed to load Midtrans script")))
      return
    }

    console.log("[v0] Loading Midtrans Snap script")
    const script = document.createElement("script")
    script.src = "https://app.sandbox.midtrans.com/snap/snap.js"
    script.setAttribute("data-client-key", clientKey)
    script.onload = () => {
      console.log("[v0] Midtrans Snap script loaded successfully")
      resolve()
    }
    script.onerror = () => {
      console.error("[v0] Failed to load Midtrans Snap script")
      reject(new Error("Gagal memuat sistem pembayaran. Silakan refresh halaman atau coba lagi."))
    }
    document.body.appendChild(script)
  })
}

export function openMidtransPayment(token: string, options: MidtransOptions): void {
  if (typeof window === "undefined") {
    console.error("[v0] Cannot open Midtrans payment on server")
    return
  }

  if (!window.snap) {
    console.error("[v0] Midtrans Snap not loaded")
    if (options.onError) {
      options.onError({ error: "Midtrans Snap not loaded" })
    }
    return
  }

  console.log("[v0] Opening Midtrans payment popup")
  window.snap.pay(token, options)
}
