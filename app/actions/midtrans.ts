"use server"

export async function checkMidtransConfig(): Promise<boolean> {
  const serverKey = process.env.MIDTRANS_SERVER_KEY
  const clientKey = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY

  return !!(serverKey && clientKey)
}

export async function createMidtransTransaction(orderData: {
  orderId: string
  amount: number
  customerName: string
  customerEmail: string
  items: Array<{ name: string; price: number; quantity: number }>
}): Promise<string> {
  const serverKey = process.env.MIDTRANS_SERVER_KEY

  if (!serverKey) {
    console.error("[v0] MIDTRANS_SERVER_KEY not configured")
    throw new Error(
      "Pembayaran online belum dikonfigurasi. Silakan tambahkan MIDTRANS_SERVER_KEY di environment variables atau gunakan metode pembayaran tunai.",
    )
  }

  try {
    const authString = Buffer.from(serverKey + ":").toString("base64")

    const response = await fetch("https://app.sandbox.midtrans.com/snap/v1/transactions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${authString}`,
        Accept: "application/json",
      },
      body: JSON.stringify({
        transaction_details: {
          order_id: orderData.orderId,
          gross_amount: orderData.amount,
        },
        customer_details: {
          first_name: orderData.customerName,
          email: orderData.customerEmail,
        },
        item_details: orderData.items.map((item) => ({
          id: item.name.substring(0, 50),
          price: item.price,
          quantity: item.quantity,
          name: item.name,
        })),
        credit_card: {
          secure: true,
        },
      }),
    })

    if (!response.ok) {
      const errorData = await response.json()
      console.error("[v0] Midtrans API error:", errorData)
      const errorMessage = errorData.error_messages?.join(", ") || "Terjadi kesalahan pada sistem pembayaran"
      throw new Error(errorMessage)
    }

    const data = await response.json()
    console.log("[v0] Midtrans transaction created successfully")
    return data.token
  } catch (error) {
    console.error("[v0] Failed to create Midtrans transaction:", error)
    if (error instanceof Error) {
      throw error
    }
    throw new Error("Gagal memproses pembayaran. Silakan coba lagi atau gunakan metode pembayaran tunai.")
  }
}

export async function getMidtransClientKey(): Promise<string> {
  const clientKey = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY

  if (!clientKey) {
    console.error("[v0] NEXT_PUBLIC_MIDTRANS_CLIENT_KEY not configured")
    throw new Error(
      "Pembayaran online belum dikonfigurasi. Silakan tambahkan NEXT_PUBLIC_MIDTRANS_CLIENT_KEY di environment variables.",
    )
  }

  return clientKey
}
