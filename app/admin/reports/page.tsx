"use client"

import { useState, useEffect } from "react"
import { AdminLayout } from "@/components/admin-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { getOrders } from "@/lib/orders"
import { exportToExcel, exportToPDF } from "@/lib/export-utils"
import { TrendingUp, DollarSign, ShoppingBag, Users, FileSpreadsheet, FileText } from "lucide-react"
import type { Order } from "@/lib/types"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"

export default function AdminReportsPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [dateFilter, setDateFilter] = useState<string>("today")
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([])

  useEffect(() => {
    const allOrders = getOrders()
    setOrders(allOrders)
  }, [])

  useEffect(() => {
    const now = new Date()
    let filtered = orders

    switch (dateFilter) {
      case "today":
        filtered = orders.filter((order) => {
          const orderDate = new Date(order.createdAt)
          return (
            orderDate.getDate() === now.getDate() &&
            orderDate.getMonth() === now.getMonth() &&
            orderDate.getFullYear() === now.getFullYear()
          )
        })
        break
      case "week":
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        filtered = orders.filter((order) => new Date(order.createdAt) >= weekAgo)
        break
      case "month":
        filtered = orders.filter((order) => {
          const orderDate = new Date(order.createdAt)
          return orderDate.getMonth() === now.getMonth() && orderDate.getFullYear() === now.getFullYear()
        })
        break
      case "all":
        filtered = orders
        break
    }

    setFilteredOrders(filtered)
  }, [orders, dateFilter])

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price)
  }

  // Calculate statistics
  const totalRevenue = filteredOrders
    .filter((order) => order.paymentStatus === "paid")
    .reduce((sum, order) => sum + order.totalAmount, 0)

  const totalOrders = filteredOrders.length
  const completedOrders = filteredOrders.filter((order) => order.status === "completed").length
  const uniqueCustomers = new Set(filteredOrders.map((order) => order.userId)).size

  // Revenue by day
  const revenueByDay = filteredOrders
    .filter((order) => order.paymentStatus === "paid")
    .reduce(
      (acc, order) => {
        const date = new Date(order.createdAt).toLocaleDateString("id-ID", { day: "2-digit", month: "short" })
        acc[date] = (acc[date] || 0) + order.totalAmount
        return acc
      },
      {} as Record<string, number>,
    )

  const revenueChartData = Object.entries(revenueByDay)
    .map(([date, revenue]) => ({ date, revenue }))
    .slice(-7)

  // Popular menu items
  const menuItemStats = filteredOrders.reduce(
    (acc, order) => {
      order.items.forEach((item) => {
        if (!acc[item.menuItemName]) {
          acc[item.menuItemName] = { name: item.menuItemName, quantity: 0, revenue: 0 }
        }
        acc[item.menuItemName].quantity += item.quantity
        acc[item.menuItemName].revenue += item.price * item.quantity
      })
      return acc
    },
    {} as Record<string, { name: string; quantity: number; revenue: number }>,
  )

  const popularItems = Object.values(menuItemStats)
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5)

  // Order status distribution
  const statusDistribution = filteredOrders.reduce(
    (acc, order) => {
      acc[order.status] = (acc[order.status] || 0) + 1
      return acc
    },
    {} as Record<string, number>,
  )

  const statusChartData = Object.entries(statusDistribution).map(([status, count]) => ({
    name:
      status === "pending"
        ? "Menunggu"
        : status === "paid"
          ? "Dibayar"
          : status === "processing"
            ? "Diproses"
            : status === "ready"
              ? "Siap"
              : status === "completed"
                ? "Selesai"
                : "Dibatalkan",
    value: count,
  }))

  const COLORS = ["#f97316", "#fb923c", "#fdba74", "#fed7aa", "#22c55e", "#ef4444"]

  const handleExportExcel = () => {
    const stats = {
      totalRevenue,
      totalOrders,
      completedOrders,
      uniqueCustomers,
    }
    exportToExcel(filteredOrders, stats, popularItems, dateFilter)
  }

  const handleExportPDF = () => {
    const stats = {
      totalRevenue,
      totalOrders,
      completedOrders,
      uniqueCustomers,
    }
    exportToPDF(filteredOrders, stats, popularItems, dateFilter)
  }

  return (
    <AdminLayout title="Laporan & Analitik">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h2 className="text-xl font-semibold">Ringkasan Penjualan</h2>
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <Button onClick={handleExportExcel} variant="outline" className="gap-2 bg-transparent">
              <FileSpreadsheet className="h-4 w-4" />
              Export Excel
            </Button>
            <Button onClick={handleExportPDF} variant="outline" className="gap-2 bg-transparent">
              <FileText className="h-4 w-4" />
              Export PDF
            </Button>
            <Select value={dateFilter} onValueChange={setDateFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="today">Hari Ini</SelectItem>
                <SelectItem value="week">7 Hari Terakhir</SelectItem>
                <SelectItem value="month">Bulan Ini</SelectItem>
                <SelectItem value="all">Semua Waktu</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Pendapatan</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatPrice(totalRevenue)}</div>
              <p className="text-xs text-muted-foreground">Dari pesanan lunas</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Pesanan</CardTitle>
              <ShoppingBag className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalOrders}</div>
              <p className="text-xs text-muted-foreground">Semua status</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Pesanan Selesai</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{completedOrders}</div>
              <p className="text-xs text-muted-foreground">
                {totalOrders > 0 ? `${Math.round((completedOrders / totalOrders) * 100)}%` : "0%"} dari total
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Pelanggan Unik</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{uniqueCustomers}</div>
              <p className="text-xs text-muted-foreground">Siswa yang memesan</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Pendapatan Harian</CardTitle>
            </CardHeader>
            <CardContent>
              {revenueChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={revenueChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip
                      formatter={(value: number) => formatPrice(value)}
                      contentStyle={{
                        backgroundColor: "hsl(var(--background))",
                        border: "1px solid hsl(var(--border))",
                      }}
                    />
                    <Bar dataKey="revenue" fill="#f97316" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  Tidak ada data untuk ditampilkan
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Distribusi Status Pesanan</CardTitle>
            </CardHeader>
            <CardContent>
              {statusChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={statusChartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {statusChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--background))",
                        border: "1px solid hsl(var(--border))",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  Tidak ada data untuk ditampilkan
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Menu Terpopuler</CardTitle>
          </CardHeader>
          <CardContent>
            {popularItems.length > 0 ? (
              <div className="space-y-4">
                {popularItems.map((item, index) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-4 flex-1">
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-orange-100 text-orange-600 font-bold text-sm">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-muted-foreground">{item.quantity} terjual</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-orange-600">{formatPrice(item.revenue)}</p>
                      <p className="text-xs text-muted-foreground">Pendapatan</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">Tidak ada data untuk ditampilkan</div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  )
}
