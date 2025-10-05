"use client"

import type React from "react"

import { useState } from "react"
import { AdminLayout } from "@/components/admin-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MOCK_MENU_ITEMS } from "@/lib/mock-data"
import type { MenuItem } from "@/lib/types"
import { Plus, Pencil, Trash2, Search } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

const CATEGORIES = ["Indomie Goreng", "Indomie Kuah", "Minuman", "Tambahan"]

export default function AdminMenuPage() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>(MOCK_MENU_ITEMS)
  const [searchQuery, setSearchQuery] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    image: "",
    available: true,
  })
  const { toast } = useToast()

  const filteredItems = menuItems.filter(
    (item) =>
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const handleOpenDialog = (item?: MenuItem) => {
    if (item) {
      setEditingItem(item)
      setFormData({
        name: item.name,
        description: item.description,
        price: item.price.toString(),
        category: item.category,
        image: item.image,
        available: item.available,
      })
    } else {
      setEditingItem(null)
      setFormData({
        name: "",
        description: "",
        price: "",
        category: "",
        image: "",
        available: true,
      })
    }
    setIsDialogOpen(true)
  }

  const handleCloseDialog = () => {
    setIsDialogOpen(false)
    setEditingItem(null)
    setFormData({
      name: "",
      description: "",
      price: "",
      category: "",
      image: "",
      available: true,
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name || !formData.price || !formData.category) {
      toast({
        title: "Error",
        description: "Mohon lengkapi semua field yang wajib diisi",
        variant: "destructive",
      })
      return
    }

    if (editingItem) {
      // Update existing item
      setMenuItems(
        menuItems.map((item) =>
          item.id === editingItem.id
            ? {
                ...item,
                name: formData.name,
                description: formData.description,
                price: Number.parseInt(formData.price),
                category: formData.category,
                image: formData.image || item.image,
                available: formData.available,
              }
            : item,
        ),
      )
      toast({
        title: "Berhasil",
        description: "Menu berhasil diperbarui",
      })
    } else {
      // Add new item
      const newItem: MenuItem = {
        id: Date.now().toString(),
        name: formData.name,
        description: formData.description,
        price: Number.parseInt(formData.price),
        category: formData.category,
        image: formData.image || "/diverse-food-spread.png",
        available: formData.available,
        createdAt: new Date(),
      }
      setMenuItems([...menuItems, newItem])
      toast({
        title: "Berhasil",
        description: "Menu baru berhasil ditambahkan",
      })
    }

    handleCloseDialog()
  }

  const handleDelete = (id: string) => {
    if (confirm("Apakah Anda yakin ingin menghapus menu ini?")) {
      setMenuItems(menuItems.filter((item) => item.id !== id))
      toast({
        title: "Berhasil",
        description: "Menu berhasil dihapus",
      })
    }
  }

  const toggleAvailability = (id: string) => {
    setMenuItems(menuItems.map((item) => (item.id === id ? { ...item, available: !item.available } : item)))
    toast({
      title: "Berhasil",
      description: "Status ketersediaan menu diperbarui",
    })
  }

  return (
    <AdminLayout title="Kelola Menu">
      <div className="space-y-4 sm:space-y-6">
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-full sm:max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Cari menu..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-10"
            />
          </div>
          <Button onClick={() => handleOpenDialog()} className="gap-2 w-full sm:w-auto">
            <Plus className="h-4 w-4" />
            Tambah Menu
          </Button>
        </div>

        <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <Card key={item.id}>
              <CardHeader className="p-0">
                <img
                  src={item.image || "/placeholder.svg"}
                  alt={item.name}
                  className="h-40 sm:h-48 w-full object-cover rounded-t-lg"
                />
              </CardHeader>
              <CardContent className="p-3 sm:p-4 space-y-3">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base sm:text-lg line-clamp-2">{item.name}</CardTitle>
                    <span
                      className={`text-[10px] sm:text-xs px-2 py-1 rounded-full shrink-0 ${
                        item.available ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                      }`}
                    >
                      {item.available ? "Tersedia" : "Habis"}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-1 line-clamp-2">{item.description}</p>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-1">Kategori: {item.category}</p>
                  <p className="text-base sm:text-lg font-semibold text-orange-600 mt-2">
                    Rp {item.price.toLocaleString("id-ID")}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toggleAvailability(item.id)}
                    className="flex-1 text-xs sm:text-sm h-8 sm:h-9"
                  >
                    {item.available ? "Tandai Habis" : "Tandai Tersedia"}
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleOpenDialog(item)} className="h-8 sm:h-9">
                    <Pencil className="h-3 w-3 sm:h-4 sm:w-4" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleDelete(item.id)} className="h-8 sm:h-9">
                    <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredItems.length === 0 && (
          <Card>
            <CardContent className="p-12 text-center">
              <p className="text-sm text-muted-foreground">Tidak ada menu ditemukan</p>
            </CardContent>
          </Card>
        )}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-[95vw] sm:max-w-md max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base sm:text-lg">{editingItem ? "Edit Menu" : "Tambah Menu Baru"}</DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">
              {editingItem ? "Perbarui informasi menu" : "Tambahkan menu baru ke daftar"}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm">
                Nama Menu <span className="text-red-500">*</span>
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Contoh: Indomie Goreng Spesial"
                required
                className="h-10"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description" className="text-sm">
                Deskripsi
              </Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Deskripsi menu..."
                rows={3}
                className="text-sm"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="price" className="text-sm">
                Harga (Rp) <span className="text-red-500">*</span>
              </Label>
              <Input
                id="price"
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                placeholder="5000"
                required
                className="h-10"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category" className="text-sm">
                Kategori <span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.category}
                onValueChange={(value) => setFormData({ ...formData, category: value })}
              >
                <SelectTrigger className="h-10">
                  <SelectValue placeholder="Pilih kategori" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="image" className="text-sm">
                URL Gambar
              </Label>
              <Input
                id="image"
                value={formData.image}
                onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                placeholder="https://example.com/image.jpg"
                className="h-10"
              />
              <p className="text-[10px] sm:text-xs text-muted-foreground">Kosongkan untuk menggunakan gambar default</p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="available"
                checked={formData.available}
                onChange={(e) => setFormData({ ...formData, available: e.target.checked })}
                className="h-4 w-4"
              />
              <Label htmlFor="available" className="cursor-pointer text-sm">
                Menu tersedia
              </Label>
            </div>
            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                type="button"
                variant="outline"
                onClick={handleCloseDialog}
                className="flex-1 sm:flex-none bg-transparent"
              >
                Batal
              </Button>
              <Button type="submit" className="flex-1 sm:flex-none">
                {editingItem ? "Perbarui" : "Tambah"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  )
}
