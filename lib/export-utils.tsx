"use client"

import type { Order } from "./types"

// Excel export using simple CSV format (works without external libraries)
export function exportToExcel(
  orders: Order[],
  stats: {
    totalRevenue: number
    totalOrders: number
    completedOrders: number
    uniqueCustomers: number
  },
  popularItems: Array<{ name: string; quantity: number; revenue: number }>,
  dateFilter: string,
) {
  const formatPrice = (price: number) => price.toLocaleString("id-ID")
  const dateLabel =
    dateFilter === "today"
      ? "Hari Ini"
      : dateFilter === "week"
        ? "7 Hari Terakhir"
        : dateFilter === "month"
          ? "Bulan Ini"
          : "Semua Waktu"

  // Create CSV content
  let csv = "LAPORAN PENJUALAN WARMINDO\n"
  csv += `Periode: ${dateLabel}\n`
  csv += `Tanggal Export: ${new Date().toLocaleDateString("id-ID")}\n\n`

  // Summary statistics
  csv += "RINGKASAN\n"
  csv += "Metrik,Nilai\n"
  csv += `Total Pendapatan,Rp ${formatPrice(stats.totalRevenue)}\n`
  csv += `Total Pesanan,${stats.totalOrders}\n`
  csv += `Pesanan Selesai,${stats.completedOrders}\n`
  csv += `Pelanggan Unik,${stats.uniqueCustomers}\n\n`

  // Popular items
  csv += "MENU TERPOPULER\n"
  csv += "Peringkat,Nama Menu,Jumlah Terjual,Pendapatan\n"
  popularItems.forEach((item, index) => {
    csv += `${index + 1},${item.name},${item.quantity},Rp ${formatPrice(item.revenue)}\n`
  })
  csv += "\n"

  // Detailed orders
  csv += "DETAIL PESANAN\n"
  csv += "No. Pesanan,Tanggal,Pelanggan,Total,Status Pembayaran,Status Pesanan\n"
  orders.forEach((order) => {
    const date = new Date(order.createdAt).toLocaleString("id-ID")
    const paymentStatus =
      order.paymentStatus === "paid" ? "Lunas" : order.paymentStatus === "pending" ? "Menunggu" : "Gagal"
    const orderStatus =
      order.status === "pending"
        ? "Menunggu"
        : order.status === "paid"
          ? "Dibayar"
          : order.status === "processing"
            ? "Diproses"
            : order.status === "ready"
              ? "Siap"
              : order.status === "completed"
                ? "Selesai"
                : "Dibatalkan"
    csv += `${order.orderNumber},${date},${order.customerName},Rp ${formatPrice(order.totalAmount)},${paymentStatus},${orderStatus}\n`
  })

  // Download CSV file
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
  const link = document.createElement("a")
  const url = URL.createObjectURL(blob)
  link.setAttribute("href", url)
  link.setAttribute("download", `laporan-warmindo-${dateFilter}-${Date.now()}.csv`)
  link.style.visibility = "hidden"
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

// PDF export using browser print
export function exportToPDF(
  orders: Order[],
  stats: {
    totalRevenue: number
    totalOrders: number
    completedOrders: number
    uniqueCustomers: number
  },
  popularItems: Array<{ name: string; quantity: number; revenue: number }>,
  dateFilter: string,
) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price)
  }

  const dateLabel =
    dateFilter === "today"
      ? "Hari Ini"
      : dateFilter === "week"
        ? "7 Hari Terakhir"
        : dateFilter === "month"
          ? "Bulan Ini"
          : "Semua Waktu"

  // Create a new window with printable content
  const printWindow = window.open("", "_blank")
  if (!printWindow) {
    alert("Mohon izinkan popup untuk mengunduh PDF")
    return
  }

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Laporan Warmindo - ${dateLabel}</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          padding: 20px;
          max-width: 1200px;
          margin: 0 auto;
        }
        h1 {
          color: #f97316;
          border-bottom: 3px solid #f97316;
          padding-bottom: 10px;
        }
        h2 {
          color: #333;
          margin-top: 30px;
          border-bottom: 2px solid #e5e7eb;
          padding-bottom: 5px;
        }
        .header {
          text-align: center;
          margin-bottom: 30px;
        }
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 15px;
          margin: 20px 0;
        }
        .stat-card {
          border: 1px solid #e5e7eb;
          padding: 15px;
          border-radius: 8px;
          background: #f9fafb;
        }
        .stat-label {
          font-size: 12px;
          color: #6b7280;
          margin-bottom: 5px;
        }
        .stat-value {
          font-size: 24px;
          font-weight: bold;
          color: #111827;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin: 20px 0;
        }
        th, td {
          border: 1px solid #e5e7eb;
          padding: 10px;
          text-align: left;
        }
        th {
          background-color: #f97316;
          color: white;
          font-weight: bold;
        }
        tr:nth-child(even) {
          background-color: #f9fafb;
        }
        .footer {
          margin-top: 40px;
          text-align: center;
          font-size: 12px;
          color: #6b7280;
        }
        @media print {
          body { padding: 0; }
          .no-print { display: none; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>LAPORAN PENJUALAN WARMINDO</h1>
        <p><strong>Periode:</strong> ${dateLabel}</p>
        <p><strong>Tanggal Export:</strong> ${new Date().toLocaleDateString("id-ID", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
      </div>

      <h2>Ringkasan Penjualan</h2>
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-label">Total Pendapatan</div>
          <div class="stat-value">${formatPrice(stats.totalRevenue)}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Total Pesanan</div>
          <div class="stat-value">${stats.totalOrders}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Pesanan Selesai</div>
          <div class="stat-value">${stats.completedOrders}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Pelanggan Unik</div>
          <div class="stat-value">${stats.uniqueCustomers}</div>
        </div>
      </div>

      <h2>Menu Terpopuler</h2>
      <table>
        <thead>
          <tr>
            <th>Peringkat</th>
            <th>Nama Menu</th>
            <th>Jumlah Terjual</th>
            <th>Pendapatan</th>
          </tr>
        </thead>
        <tbody>
          ${popularItems
            .map(
              (item, index) => `
            <tr>
              <td>${index + 1}</td>
              <td>${item.name}</td>
              <td>${item.quantity}</td>
              <td>${formatPrice(item.revenue)}</td>
            </tr>
          `,
            )
            .join("")}
        </tbody>
      </table>

      <h2>Detail Pesanan</h2>
      <table>
        <thead>
          <tr>
            <th>No. Pesanan</th>
            <th>Tanggal</th>
            <th>Pelanggan</th>
            <th>Total</th>
            <th>Status Pembayaran</th>
            <th>Status Pesanan</th>
          </tr>
        </thead>
        <tbody>
          ${orders
            .map((order) => {
              const date = new Date(order.createdAt).toLocaleString("id-ID")
              const paymentStatus =
                order.paymentStatus === "paid" ? "Lunas" : order.paymentStatus === "pending" ? "Menunggu" : "Gagal"
              const orderStatus =
                order.status === "pending"
                  ? "Menunggu"
                  : order.status === "paid"
                    ? "Dibayar"
                    : order.status === "processing"
                      ? "Diproses"
                      : order.status === "ready"
                        ? "Siap"
                        : order.status === "completed"
                          ? "Selesai"
                          : "Dibatalkan"
              return `
            <tr>
              <td>${order.orderNumber}</td>
              <td>${date}</td>
              <td>${order.customerName}</td>
              <td>${formatPrice(order.totalAmount)}</td>
              <td>${paymentStatus}</td>
              <td>${orderStatus}</td>
            </tr>
          `
            })
            .join("")}
        </tbody>
      </table>

      <div class="footer">
        <p>Laporan ini dibuat secara otomatis oleh Sistem Warmindo Kantin Sekolah</p>
      </div>

      <script>
        window.onload = function() {
          window.print();
        }
      </script>
    </body>
    </html>
  `

  printWindow.document.write(html)
  printWindow.document.close()
}
