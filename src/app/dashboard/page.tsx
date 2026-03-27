"use client"
import { useState, useEffect, useCallback, useRef } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import {
  Trash2, Plus, Edit2, ChevronUp, ChevronDown, Eye, Copy, Download, Settings,
  QrCode, LogOut, ExternalLink, Star, Flame, Leaf, Sparkles, ToggleLeft, ToggleRight,
  Menu, Search, Check, X, LayoutGrid, Phone, Wifi, Instagram, Share2, Clock, Pencil
} from "lucide-react"
import { LogoIcon } from "@/components/logo"
import type { Lang } from "@/lib/i18n"
import { translations } from "@/lib/i18n"

type MenuItem = {
  id: string; name: string; nameAr?: string; description?: string; descriptionAr?: string
  price: number; image?: string; allergens?: string; isAvailable: boolean; isPopular: boolean; isNew: boolean
  isSpicy: boolean; isVegetarian: boolean; sortOrder: number
}
type Category = {
  id: string; name: string; nameAr?: string; icon?: string; sortOrder: number; isActive: boolean; items: MenuItem[]
}
type Restaurant = {
  id: string; name: string; nameAr?: string; slug: string; phone?: string; address?: string
  themeColor: string; currency: string; showPrices: boolean; wifiPassword?: string; logo?: string | null
  instagram?: string; facebook?: string; openingHours?: string; categories: Category[]
}

const DAYS = [
  { key: "mon", labelFr: "Lundi", labelAr: "الاثنين" },
  { key: "tue", labelFr: "Mardi", labelAr: "الثلاثاء" },
  { key: "wed", labelFr: "Mercredi", labelAr: "الأربعاء" },
  { key: "thu", labelFr: "Jeudi", labelAr: "الخميس" },
  { key: "fri", labelFr: "Vendredi", labelAr: "الجمعة" },
  { key: "sat", labelFr: "Samedi", labelAr: "السبت" },
  { key: "sun", labelFr: "Dimanche", labelAr: "الأحد" },
]

const FOOD_EMOJIS = ["🍕", "🍔", "🌮", "🍜", "🍱", "🥗", "🍣", "🥙", "🍗", "🥩", "🍝", "🫕",
  "🥪", "🌯", "🥘", "🍲", "🫔", "🍛", "☕", "🧃", "🥤", "🍺", "🍷", "🧋",
  "🍰", "🎂", "🧁", "🍩", "🍪", "🍫", "🍦", "🥐"]

const ALLERGENS = [
  { id: "gluten", label: "Gluten", icon: "🌾" },
  { id: "lait", label: "Lait", icon: "🥛" },
  { id: "noix", label: "Noix", icon: "🥜" },
  { id: "oeufs", label: "Oeufs", icon: "🥚" },
  { id: "poisson", label: "Poisson", icon: "🐟" },
  { id: "soja", label: "Soja", icon: "🫘" },
]

function compressImageClient(file: File, maxSize: number, quality: number): Promise<File> {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement("canvas")
      let w = img.width, h = img.height
      if (w > maxSize || h > maxSize) {
        if (w > h) { h = (h / w) * maxSize; w = maxSize }
        else { w = (w / h) * maxSize; h = maxSize }
      }
      canvas.width = w; canvas.height = h
      canvas.getContext("2d")!.drawImage(img, 0, 0, w, h)
      canvas.toBlob((blob) => {
        resolve(new File([blob!], file.name.replace(/\.\w+$/, ".jpg"), { type: "image/jpeg" }))
      }, "image/jpeg", quality)
    }
    img.src = URL.createObjectURL(file)
  })
}

export default function Dashboard() {
  const router = useRouter()
  const [lang, setLang] = useState<Lang>("fr")
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<"menu" | "settings" | "qr">("menu")
  const [newCategory, setNewCategory] = useState({ name: "", nameAr: "", icon: "" })
  const [showAddItem, setShowAddItem] = useState<string | null>(null)
  const [newItem, setNewItem] = useState({ name: "", nameAr: "", description: "", descriptionAr: "", price: 0, image: "", allergens: "" })
  const [newItemImageUploading, setNewItemImageUploading] = useState(false)
  const [editItemImageUploading, setEditItemImageUploading] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  // Header name editing
  const [editingName, setEditingName] = useState(false)
  const [headerName, setHeaderName] = useState("")
  const nameInputRef = useRef<HTMLInputElement>(null)

  // Inline edit states
  const [editingItem, setEditingItem] = useState<string | null>(null)
  const [editItemData, setEditItemData] = useState<Partial<MenuItem>>({})
  const [editingCategory, setEditingCategory] = useState<string | null>(null)
  const [editCatData, setEditCatData] = useState<{ name: string; nameAr: string; icon: string }>({ name: "", nameAr: "", icon: "" })

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch("/api/restaurants")
      if (res.status === 401) { router.push("/login"); return }
      const data = await res.json()
      if (data[0]) {
        setRestaurant(data[0])
        setHeaderName(data[0].name)
      }
    } catch {} finally { setLoading(false) }
  }, [router])

  useEffect(() => { fetchData() }, [fetchData])

  useEffect(() => {
    if (editingName && nameInputRef.current) nameInputRef.current.focus()
  }, [editingName])

  const markUpdated = () => setLastUpdated(new Date())

  // Category actions
  const addCategory = async () => {
    if (!newCategory.name || !restaurant) return
    await fetch("/api/categories", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ restaurantId: restaurant.id, ...newCategory }) })
    setNewCategory({ name: "", nameAr: "", icon: "" })
    markUpdated()
    fetchData()
  }

  const deleteCategory = async (id: string) => {
    if (!confirm(translations[lang].dashboard.confirmDeleteCategory)) return
    await fetch("/api/categories", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) })
    markUpdated()
    fetchData()
  }

  const saveCategoryEdit = async (id: string) => {
    await fetch("/api/categories", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, ...editCatData }) })
    setEditingCategory(null)
    markUpdated()
    fetchData()
  }

  const reorderCategory = async (cat: Category, dir: "up" | "down") => {
    if (!restaurant) return
    const cats = [...restaurant.categories].sort((a, b) => a.sortOrder - b.sortOrder)
    const idx = cats.findIndex((c) => c.id === cat.id)
    const swapIdx = dir === "up" ? idx - 1 : idx + 1
    if (swapIdx < 0 || swapIdx >= cats.length) return
    const other = cats[swapIdx]
    await Promise.all([
      fetch("/api/categories", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: cat.id, sortOrder: other.sortOrder }) }),
      fetch("/api/categories", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: other.id, sortOrder: cat.sortOrder }) }),
    ])
    fetchData()
  }

  // Item actions
  const addItem = async (categoryId: string) => {
    if (!newItem.name || !newItem.price) return
    await fetch("/api/items", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ categoryId, ...newItem }) })
    setNewItem({ name: "", nameAr: "", description: "", descriptionAr: "", price: 0, image: "", allergens: "" })
    setShowAddItem(null)
    markUpdated()
    fetchData()
  }

  const uploadItemImage = async (file: File, forNew: boolean) => {
    if (file.size > 5 * 1024 * 1024) { alert("Max 5 Mo"); return }
    if (forNew) setNewItemImageUploading(true)
    else setEditItemImageUploading(true)
    try {
      const compressed = await compressImageClient(file, 600, 0.85)
      const fd = new FormData()
      fd.append("file", compressed)
      const res = await fetch("/api/upload", { method: "POST", body: fd })
      const data = await res.json()
      if (data.url) {
        if (forNew) setNewItem((p) => ({ ...p, image: data.url }))
        else setEditItemData((p) => ({ ...p, image: data.url }))
      }
    } catch (e: any) { alert("Erreur upload: " + e.message) }
    finally {
      if (forNew) setNewItemImageUploading(false)
      else setEditItemImageUploading(false)
    }
  }

  const toggleItem = async (item: MenuItem) => {
    await fetch("/api/items", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: item.id, isAvailable: !item.isAvailable }) })
    markUpdated()
    fetchData()
  }

  const toggleBadge = async (item: MenuItem, field: "isPopular" | "isNew" | "isSpicy" | "isVegetarian") => {
    await fetch("/api/items", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: item.id, [field]: !item[field] }) })
    markUpdated()
    fetchData()
  }

  const deleteItem = async (id: string) => {
    if (!confirm(translations[lang].dashboard.confirmDeleteItem)) return
    await fetch("/api/items", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) })
    markUpdated()
    fetchData()
  }

  const startEditItem = (item: MenuItem) => {
    setEditingItem(item.id)
    setEditItemData({ name: item.name, nameAr: item.nameAr, description: item.description, price: item.price, image: item.image, allergens: item.allergens })
  }

  const saveItemEdit = async (id: string) => {
    await fetch("/api/items", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, ...editItemData }) })
    setEditingItem(null)
    markUpdated()
    fetchData()
  }

  const bulkToggleCategory = async (cat: Category, available: boolean) => {
    await Promise.all(cat.items.map((item) =>
      fetch("/api/items", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: item.id, isAvailable: available }) })
    ))
    markUpdated()
    fetchData()
  }

  const updateSettings = async (updates: Partial<Restaurant>) => {
    if (!restaurant) return
    await fetch("/api/restaurants", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: restaurant.id, ...updates }) })
    markUpdated()
    fetchData()
  }

  const saveHeaderName = async () => {
    if (!headerName.trim() || !restaurant) { setEditingName(false); return }
    await updateSettings({ name: headerName.trim() })
    setEditingName(false)
  }

  const T = translations[lang].dashboard
  const Tcommon = translations[lang].common

  const langOptions: { value: Lang; label: string }[] = [
    { value: "fr", label: "FR" },
    { value: "ar", label: "عربي" },
    { value: "en", label: "EN" },
  ]

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-stone-50">
      <div className="text-center">
        <div className="animate-spin w-10 h-10 border-2 border-amber-600 border-t-transparent rounded-full mx-auto mb-3" />
        <p className="text-sm text-neutral-400">{translations[lang].dashboard.loading}</p>
      </div>
    </div>
  )

  if (!restaurant) return (
    <div className="min-h-screen flex items-center justify-center text-neutral-500 bg-stone-50">
      {translations[lang].dashboard.noRestaurant}
    </div>
  )

  const menuUrl = `https://menu.comwarm.shop/menu/${restaurant.slug}`
  const totalItems = restaurant.categories.reduce((s, c) => s + c.items.length, 0)
  const availableItems = restaurant.categories.reduce((s, c) => s + c.items.filter((i) => i.isAvailable).length, 0)
  const unavailableItems = totalItems - availableItems
  const inputClass = "w-full h-10 px-3.5 border border-stone-200 bg-stone-50 rounded-xl text-sm outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white transition"

  const filteredCategories = restaurant.categories.map((cat) => ({
    ...cat,
    items: searchQuery
      ? cat.items.filter((i) => i.name.toLowerCase().includes(searchQuery.toLowerCase()) || (i.nameAr || "").includes(searchQuery))
      : cat.items,
  })).filter((cat) => !searchQuery || cat.items.length > 0)

  const sortedCategories = [...filteredCategories].sort((a, b) => a.sortOrder - b.sortOrder)

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`Consultez notre menu : ${menuUrl}`)}`

  const exportMenuPDF = () => {
    const cats = [...restaurant.categories].sort((a, b) => a.sortOrder - b.sortOrder)
    const rows = cats.map(cat => {
      const items = cat.items.filter(i => i.isAvailable).sort((a, b) => a.sortOrder - b.sortOrder)
      const itemRows = items.map(item => `
        <tr>
          <td style="padding:8px 12px;border-bottom:1px solid #f0f0f0;">
            <strong style="font-size:14px">${item.name}</strong>
            ${item.nameAr ? `<span style="color:#999;font-size:12px;margin-right:8px;direction:rtl"> / ${item.nameAr}</span>` : ""}
            ${item.description ? `<br><span style="color:#777;font-size:11px">${item.description}</span>` : ""}
            ${item.allergens ? `<br><span style="color:#c2410c;font-size:10px">Allergènes: ${item.allergens}</span>` : ""}
          </td>
          <td style="padding:8px 12px;text-align:right;font-weight:700;font-size:15px;color:#b45309;white-space:nowrap;border-bottom:1px solid #f0f0f0;">
            ${item.price.toFixed(3)} DT
          </td>
        </tr>`).join("")
      return `
        <tr><td colspan="2" style="padding:16px 12px 8px;background:#fafaf9;font-size:13px;font-weight:700;letter-spacing:0.05em;text-transform:uppercase;color:#57534e;border-top:2px solid #e7e5e4;">
          ${cat.icon ? cat.icon + " " : ""}${cat.name}${cat.nameAr ? ` / ${cat.nameAr}` : ""}
        </td></tr>
        ${itemRows}`
    }).join("")
    const html = `<!DOCTYPE html><html lang="fr">
<head><meta charset="UTF-8"><title>Menu — ${restaurant.name}</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:'Segoe UI',Arial,sans-serif;background:#fff;color:#1c1917;padding:40px 32px;max-width:700px;margin:0 auto}
  h1{font-size:28px;font-weight:900;color:#1c1917}
  .subtitle{color:#78716c;font-size:13px;margin-top:4px}
  .header{text-align:center;padding-bottom:24px;border-bottom:3px solid #b45309;margin-bottom:24px}
  table{width:100%;border-collapse:collapse}
  .url{color:#a8a29e;font-size:11px;margin-top:6px}
  .footer{margin-top:32px;text-align:center;color:#a8a29e;font-size:11px;border-top:1px solid #e7e5e4;padding-top:16px}
  @media print{body{padding:20px}.no-print{display:none!important}}
</style>
</head>
<body>
<div class="header">
  <h1>${restaurant.name}</h1>
  ${restaurant.nameAr ? `<div class="subtitle" dir="rtl" style="font-size:16px">${restaurant.nameAr}</div>` : ""}
  ${restaurant.address ? `<div class="subtitle">${restaurant.address}</div>` : ""}
  ${restaurant.phone ? `<div class="subtitle">${restaurant.phone}</div>` : ""}
  <div class="url">${menuUrl}</div>
</div>
<table>
  ${rows}
</table>
<div class="footer">Menu digital par Menuti • menu.comwarm.shop • Généré le ${new Date().toLocaleDateString("fr-TN")}</div>
<br>
<div class="no-print" style="text-align:center;margin-top:20px">
  <button onclick="window.print()" style="padding:12px 40px;font-size:14px;cursor:pointer;border:2px solid #1c1917;background:white;border-radius:10px;font-weight:700;margin-right:8px">
    Imprimer / طباعة
  </button>
</div>
</body></html>`
    const w = window.open("", "_blank")
    if (!w) return
    w.document.write(html)
    w.document.close()
  }

  const formatLastUpdated = (d: Date) => {
    const diff = Math.floor((Date.now() - d.getTime()) / 1000)
    if (diff < 60) return "il y a quelques secondes"
    if (diff < 3600) return `il y a ${Math.floor(diff / 60)} min`
    return `il y a ${Math.floor(diff / 3600)}h`
  }

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <header className="bg-white border-b border-stone-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <LogoIcon size={28} />
            {editingName ? (
              <div className="flex items-center gap-1.5">
                <input
                  ref={nameInputRef}
                  value={headerName}
                  onChange={(e) => setHeaderName(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") saveHeaderName(); if (e.key === "Escape") setEditingName(false) }}
                  onBlur={saveHeaderName}
                  className="h-8 px-2.5 border border-amber-400 bg-amber-50 rounded-lg text-sm font-semibold text-neutral-900 outline-none focus:ring-2 focus:ring-amber-500 w-48 max-w-full"
                />
                <button onClick={saveHeaderName} className="p-1 text-amber-600 hover:text-amber-700">
                  <Check className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setEditingName(true)}
                className="flex items-center gap-1.5 group min-w-0"
                title="Modifier le nom"
              >
                <span className="font-bold text-neutral-900 text-sm truncate group-hover:text-amber-700 transition">{restaurant.name}</span>
                <Pencil className="w-3.5 h-3.5 text-neutral-300 group-hover:text-amber-500 transition flex-shrink-0" />
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            {/* Language switcher */}
            <div className="flex items-center gap-0.5 bg-stone-100 rounded-full p-0.5">
              {langOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setLang(opt.value)}
                  className={`px-2 py-1 text-[11px] font-semibold rounded-full transition-all ${
                    lang === opt.value
                      ? "bg-white text-neutral-900 shadow-sm"
                      : "text-neutral-500 hover:text-neutral-700"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <Link href={`/menu/${restaurant.slug}`} target="_blank"
              title={T.viewMenu}
              className="flex items-center gap-1.5 text-xs text-amber-700 font-semibold hover:text-amber-800 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 rounded-lg transition">
              <ExternalLink className="w-3.5 h-3.5" />
              {T.viewMenu}
            </Link>
            <button onClick={() => { document.cookie = "menuti_token=; Max-Age=0; path=/"; router.push("/login") }}
              title={T.tabSettings}
              className="flex items-center gap-1.5 text-xs text-neutral-400 hover:text-red-500 px-3 py-1.5 rounded-lg hover:bg-red-50 transition">
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{translations[lang].nav.deconnexion}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-6">
        {/* Restaurant name + last updated */}
        <div className="mb-6 flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold text-neutral-900">{restaurant.name}</h1>
            {restaurant.nameAr && <p className="text-sm text-neutral-500 mt-0.5" dir="rtl">{restaurant.nameAr}</p>}
            <p className="text-xs text-neutral-400 mt-1 font-mono">{menuUrl}</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button onClick={exportMenuPDF}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-stone-100 text-neutral-700 hover:bg-stone-200 rounded-lg font-medium transition">
              <Download className="w-3.5 h-3.5" />
              {T.downloadPdf}
            </button>
            {lastUpdated && (
              <div className="flex items-center gap-1.5 text-xs text-neutral-400 bg-white border border-stone-200 px-3 py-1.5 rounded-full shadow-sm">
                <Clock className="w-3.5 h-3.5 text-emerald-500" />
                <span>{T.updatedAgo} {formatLastUpdated(lastUpdated)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            { label: T.categories, value: restaurant.categories.length, color: "text-blue-600", bg: "bg-blue-50" },
            { label: T.totalItems, value: totalItems, color: "text-neutral-900", bg: "bg-stone-100" },
            { label: T.available, value: availableItems, color: "text-emerald-600", bg: "bg-emerald-50" },
            { label: T.unavailable, value: unavailableItems, color: "text-red-500", bg: "bg-red-50" },
          ].map((stat) => (
            <div key={stat.label} className={`${stat.bg} rounded-2xl p-4 border border-stone-200/50`}>
              <p className={`text-2xl font-black ${stat.color}`}>{stat.value}</p>
              <p className="text-xs text-neutral-500 mt-0.5 font-medium">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-stone-100 rounded-xl p-1 mb-6">
          {([
            ["menu", T.tabMenu, <Menu key="m" className="w-3.5 h-3.5" />],
            ["qr", T.tabQr, <QrCode key="q" className="w-3.5 h-3.5" />],
            ["settings", T.tabSettings, <Settings key="s" className="w-3.5 h-3.5" />],
          ] as const).map(([key, label, icon]) => (
            <button key={key} onClick={() => setTab(key as "menu" | "settings" | "qr")}
              className={`flex-1 py-2.5 text-sm rounded-lg transition-all flex items-center justify-center gap-1.5 ${tab === key ? "bg-white font-semibold shadow-sm text-neutral-900" : "text-neutral-500 hover:text-neutral-700"}`}>
              {icon}
              {label}
            </button>
          ))}
        </div>

        {/* ── Menu Tab ── */}
        {tab === "menu" && (
          <div className="space-y-4">
            {/* Add category */}
            <div className="bg-white rounded-2xl border border-stone-200 p-5">
              <h3 className="font-semibold text-sm text-neutral-900 mb-3 flex items-center gap-2">
                <Plus className="w-4 h-4 text-amber-600" />
                {T.addCategory}
              </h3>
              <div className="flex gap-2 flex-wrap">
                <input placeholder={T.catNamePlaceholder} value={newCategory.name}
                  onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                  onKeyDown={(e) => e.key === "Enter" && addCategory()}
                  className="flex-1 min-w-[130px] h-10 px-3.5 border border-stone-200 bg-stone-50 rounded-xl text-sm outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white" />
                <input placeholder={T.catNameArPlaceholder} dir="rtl" value={newCategory.nameAr}
                  onChange={(e) => setNewCategory({ ...newCategory, nameAr: e.target.value })}
                  className="flex-1 min-w-[130px] h-10 px-3.5 border border-stone-200 bg-stone-50 rounded-xl text-sm outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white" />
                <div className="relative">
                  <input placeholder={"Emoji \�\�️"} value={newCategory.icon}
                    onChange={(e) => setNewCategory({ ...newCategory, icon: e.target.value })}
                    className="w-20 h-10 px-2 border border-stone-200 bg-stone-50 rounded-xl text-sm text-center outline-none focus:ring-2 focus:ring-amber-500" />
                </div>
                <button onClick={addCategory}
                  className="h-10 px-5 bg-neutral-900 text-white rounded-xl text-sm font-medium hover:bg-neutral-800 transition flex items-center gap-1.5">
                  <Plus className="w-4 h-4" /> {lang === "ar" ? "إضافة" : lang === "en" ? "Add" : "Ajouter"}
                </button>
              </div>
              {/* Emoji picker row */}
              <div className="mt-3">
                <p className="text-[11px] text-neutral-400 font-medium mb-1.5">{T.emojiSuggestions}</p>
                <div className="flex flex-wrap gap-1">
                  {FOOD_EMOJIS.map((emoji) => (
                    <button key={emoji}
                      onClick={() => setNewCategory({ ...newCategory, icon: emoji })}
                      className={`w-8 h-8 flex items-center justify-center text-lg rounded-lg transition hover:bg-amber-50 hover:scale-110 active:scale-95 border ${newCategory.icon === emoji ? "border-amber-400 bg-amber-50" : "border-transparent"}`}
                      type="button">
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
              <input
                placeholder={T.searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-11 pl-10 pr-4 border border-stone-200 bg-white rounded-xl text-sm outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white transition shadow-sm"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery("")} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Categories */}
            {sortedCategories.map((cat, catIdx) => (
              <div key={cat.id} className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
                {/* Category header */}
                {editingCategory === cat.id ? (
                  <div className="p-4 bg-amber-50 border-b border-amber-200">
                    <div className="flex gap-2 flex-wrap items-center">
                      <input value={editCatData.name} onChange={(e) => setEditCatData({ ...editCatData, name: e.target.value })}
                        className="flex-1 min-w-[120px] h-9 px-3 border border-amber-300 bg-white rounded-lg text-sm outline-none focus:ring-2 focus:ring-amber-500" placeholder="Nom" />
                      <input value={editCatData.nameAr} onChange={(e) => setEditCatData({ ...editCatData, nameAr: e.target.value })}
                        dir="rtl" className="flex-1 min-w-[120px] h-9 px-3 border border-amber-300 bg-white rounded-lg text-sm outline-none focus:ring-2 focus:ring-amber-500" placeholder="العربية" />
                      <input value={editCatData.icon} onChange={(e) => setEditCatData({ ...editCatData, icon: e.target.value })}
                        className="w-16 h-9 px-2 border border-amber-300 bg-white rounded-lg text-sm text-center outline-none" placeholder="Emoji" />
                      <button onClick={() => saveCategoryEdit(cat.id)}
                        className="h-9 px-4 bg-amber-600 text-white rounded-lg text-sm font-medium hover:bg-amber-700 flex items-center gap-1">
                        <Check className="w-4 h-4" /> {T.sauver}
                      </button>
                      <button onClick={() => setEditingCategory(null)}
                        className="h-9 px-3 border border-stone-200 text-neutral-500 rounded-lg text-sm hover:bg-stone-100">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    {/* Emoji picker for category edit */}
                    <div className="mt-2 flex flex-wrap gap-1">
                      {FOOD_EMOJIS.map((emoji) => (
                        <button key={emoji}
                          onClick={() => setEditCatData({ ...editCatData, icon: emoji })}
                          className={`w-7 h-7 flex items-center justify-center text-base rounded-lg transition hover:bg-amber-100 border ${editCatData.icon === emoji ? "border-amber-400 bg-amber-100" : "border-transparent"}`}
                          type="button">
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between p-4 border-b border-stone-100 bg-stone-50/50">
                    <div className="flex items-center gap-2.5">
                      {/* Reorder arrows */}
                      <div className="flex flex-col gap-0.5">
                        <button onClick={() => reorderCategory(cat, "up")} disabled={catIdx === 0}
                          className="text-neutral-300 hover:text-neutral-600 disabled:opacity-20 transition">
                          <ChevronUp className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => reorderCategory(cat, "down")} disabled={catIdx === sortedCategories.length - 1}
                          className="text-neutral-300 hover:text-neutral-600 disabled:opacity-20 transition">
                          <ChevronDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      {cat.icon && <span className="text-xl">{cat.icon}</span>}
                      <div>
                        <h3 className="font-semibold text-neutral-900 text-[15px]">{cat.name}</h3>
                        {cat.nameAr && <p className="text-xs text-neutral-400" dir="rtl">{cat.nameAr}</p>}
                      </div>
                      <span className="text-[11px] bg-stone-200 text-neutral-600 px-2 py-0.5 rounded-full font-semibold">{cat.items.length}</span>
                    </div>
                    <div className="flex gap-1.5 flex-wrap justify-end">
                      <button onClick={() => bulkToggleCategory(cat, true)} title={T.allOn}
                        className="text-xs px-2.5 py-1.5 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition font-medium">
                        {T.allOn}
                      </button>
                      <button onClick={() => bulkToggleCategory(cat, false)} title={T.allOff}
                        className="text-xs px-2.5 py-1.5 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition font-medium">
                        {T.allOff}
                      </button>
                      <button onClick={() => {
                        setEditingCategory(cat.id)
                        setEditCatData({ name: cat.name, nameAr: cat.nameAr || "", icon: cat.icon || "" })
                      }}
                        className="p-1.5 text-neutral-400 hover:text-neutral-700 hover:bg-stone-100 rounded-lg transition" title="Modifier">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => setShowAddItem(showAddItem === cat.id ? null : cat.id)}
                        className="flex items-center gap-1 text-xs px-3 py-1.5 bg-amber-50 text-amber-700 rounded-lg hover:bg-amber-100 font-medium transition">
                        <Plus className="w-3.5 h-3.5" /> {T.addItem}
                      </button>
                      <button onClick={() => deleteCategory(cat.id)}
                        className="p-1.5 text-neutral-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Add item form */}
                {showAddItem === cat.id && (
                  <div className="p-4 bg-stone-50 border-b border-stone-200">
                    <div className="grid grid-cols-2 gap-2.5">
                      <input placeholder={T.addItemTitle} value={newItem.name} onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                        className="h-10 px-3.5 border border-stone-200 bg-white rounded-xl text-sm outline-none focus:ring-2 focus:ring-amber-500" />
                      <input placeholder={T.catNameArPlaceholder} dir="rtl" value={newItem.nameAr} onChange={(e) => setNewItem({ ...newItem, nameAr: e.target.value })}
                        className="h-10 px-3.5 border border-stone-200 bg-white rounded-xl text-sm outline-none focus:ring-2 focus:ring-amber-500" />
                      <input placeholder={T.addItemDesc} value={newItem.description} onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                        className="h-10 px-3.5 border border-stone-200 bg-white rounded-xl text-sm outline-none focus:ring-2 focus:ring-amber-500" />
                      <input placeholder={T.addItemPrice} type="number" step="0.5" value={newItem.price || ""}
                        onChange={(e) => setNewItem({ ...newItem, price: parseFloat(e.target.value) || 0 })}
                        className="h-10 px-3.5 border border-stone-200 bg-white rounded-xl text-sm outline-none focus:ring-2 focus:ring-amber-500" />
                    </div>
                    {/* Allergens */}
                    <div className="mt-2.5">
                      <p className="text-[11px] text-neutral-500 font-medium mb-1.5">{T.allergens}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {ALLERGENS.map((a) => {
                          const active = (newItem.allergens || "").split(",").map(s => s.trim()).filter(Boolean).includes(a.id)
                          return (
                            <button key={a.id} type="button"
                              onClick={() => {
                                const cur = (newItem.allergens || "").split(",").map(s => s.trim()).filter(Boolean)
                                const next = active ? cur.filter(x => x !== a.id) : [...cur, a.id]
                                setNewItem({ ...newItem, allergens: next.join(",") })
                              }}
                              className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium border transition ${active ? "bg-orange-100 border-orange-400 text-orange-800" : "bg-white border-stone-200 text-neutral-500 hover:border-orange-300"}`}>
                              <span>{a.icon}</span>{a.label}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                    {/* Image upload */}
                    <div className="mt-2.5 flex items-center gap-3">
                      {newItem.image ? (
                        <div className="relative">
                          <img src={newItem.image} alt="" className="w-14 h-14 rounded-xl object-cover border border-stone-200" />
                          <button type="button" onClick={() => setNewItem({ ...newItem, image: "" })}
                            className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center text-[9px]">×</button>
                        </div>
                      ) : (
                        <div className="w-14 h-14 rounded-xl bg-stone-100 border-2 border-dashed border-stone-300 flex items-center justify-center">
                          {newItemImageUploading ? <div className="w-4 h-4 border-2 border-amber-600 border-t-transparent rounded-full animate-spin" /> : <span className="text-stone-400 text-xs">📷</span>}
                        </div>
                      )}
                      <label className="text-xs text-amber-700 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 rounded-lg cursor-pointer font-medium transition">
                        {newItemImageUploading ? Tcommon.upload : T.itemPhoto}
                        <input type="file" accept="image/*" className="hidden" disabled={newItemImageUploading}
                          onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadItemImage(f, true); e.target.value = "" }} />
                      </label>
                    </div>
                    <div className="flex gap-2 mt-3">
                      <button onClick={() => addItem(cat.id)}
                        className="px-5 py-2.5 bg-neutral-900 text-white rounded-xl text-sm font-medium hover:bg-neutral-800 transition flex items-center gap-1.5">
                        <Check className="w-4 h-4" /> {T.addItemButton}
                      </button>
                      <button onClick={() => setShowAddItem(null)}
                        className="px-4 py-2.5 border border-stone-200 text-neutral-500 rounded-xl text-sm hover:bg-stone-100 transition">
                        {T.cancel}
                      </button>
                    </div>
                  </div>
                )}

                {/* Items */}
                <div className="divide-y divide-stone-100">
                  {cat.items.map((item) => (
                    <div key={item.id} className={`group transition-colors ${!item.isAvailable ? "bg-stone-50/80" : "bg-white"}`}>
                      {editingItem === item.id ? (
                        <div className="p-4 bg-amber-50 border-l-2 border-amber-400">
                          <div className="grid grid-cols-2 gap-2 mb-3">
                            <input value={editItemData.name || ""} onChange={(e) => setEditItemData({ ...editItemData, name: e.target.value })}
                              className="h-9 px-3 border border-amber-300 bg-white rounded-lg text-sm outline-none focus:ring-2 focus:ring-amber-500" placeholder="Nom" />
                            <input value={editItemData.nameAr || ""} onChange={(e) => setEditItemData({ ...editItemData, nameAr: e.target.value })}
                              dir="rtl" className="h-9 px-3 border border-amber-300 bg-white rounded-lg text-sm outline-none focus:ring-2 focus:ring-amber-500" placeholder="الاسم" />
                            <input value={editItemData.description || ""} onChange={(e) => setEditItemData({ ...editItemData, description: e.target.value })}
                              className="h-9 px-3 border border-amber-300 bg-white rounded-lg text-sm outline-none focus:ring-2 focus:ring-amber-500 col-span-1" placeholder="Description" />
                            <input value={editItemData.price || ""} type="number" step="0.5" onChange={(e) => setEditItemData({ ...editItemData, price: parseFloat(e.target.value) || 0 })}
                              className="h-9 px-3 border border-amber-300 bg-white rounded-lg text-sm outline-none focus:ring-2 focus:ring-amber-500" placeholder="Prix DT" />
                          </div>
                          {/* Allergens edit */}
                          <div className="mb-2.5">
                            <p className="text-[11px] text-neutral-500 font-medium mb-1">{T.allergens}</p>
                            <div className="flex flex-wrap gap-1.5">
                              {ALLERGENS.map((a) => {
                                const active = (editItemData.allergens || "").split(",").map(s => s.trim()).filter(Boolean).includes(a.id)
                                return (
                                  <button key={a.id} type="button"
                                    onClick={() => {
                                      const cur = (editItemData.allergens || "").split(",").map(s => s.trim()).filter(Boolean)
                                      const next = active ? cur.filter(x => x !== a.id) : [...cur, a.id]
                                      setEditItemData({ ...editItemData, allergens: next.join(",") })
                                    }}
                                    className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium border transition ${active ? "bg-orange-100 border-orange-400 text-orange-800" : "bg-white border-stone-200 text-neutral-500 hover:border-orange-300"}`}>
                                    <span>{a.icon}</span>{a.label}
                                  </button>
                                )
                              })}
                            </div>
                          </div>
                          {/* Image edit */}
                          <div className="mb-3 flex items-center gap-3">
                            {editItemData.image ? (
                              <div className="relative">
                                <img src={editItemData.image} alt="" className="w-14 h-14 rounded-xl object-cover border border-amber-200" />
                                <button type="button" onClick={() => setEditItemData({ ...editItemData, image: "" })}
                                  className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center text-[9px]">×</button>
                              </div>
                            ) : (
                              <div className="w-14 h-14 rounded-xl bg-amber-50 border-2 border-dashed border-amber-200 flex items-center justify-center">
                                {editItemImageUploading ? <div className="w-4 h-4 border-2 border-amber-600 border-t-transparent rounded-full animate-spin" /> : <span className="text-amber-400 text-xs">📷</span>}
                              </div>
                            )}
                            <label className="text-xs text-amber-700 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 rounded-lg cursor-pointer font-medium transition border border-amber-200">
                              {editItemImageUploading ? "Upload..." : editItemData.image ? "Changer la photo" : "Ajouter une photo"}
                              <input type="file" accept="image/*" className="hidden" disabled={editItemImageUploading}
                                onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadItemImage(f, false); e.target.value = "" }} />
                            </label>
                          </div>
                          <div className="flex gap-2">
                            <button onClick={() => saveItemEdit(item.id)}
                              className="h-8 px-4 bg-amber-600 text-white rounded-lg text-xs font-semibold hover:bg-amber-700 flex items-center gap-1.5">
                              <Check className="w-3.5 h-3.5" /> {T.save}
                            </button>
                            <button onClick={() => setEditingItem(null)}
                              className="h-8 px-3 border border-stone-200 text-neutral-500 rounded-lg text-xs hover:bg-stone-100">
                              {T.cancel}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className={`flex items-center gap-3 py-3 px-4 ${!item.isAvailable ? "opacity-50" : ""}`}>
                          {item.image && (
                            <img src={item.image} alt={item.name} className="w-12 h-12 rounded-xl object-cover border border-stone-200 flex-shrink-0" />
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-sm font-medium text-neutral-900 truncate">{item.name}</span>
                              {item.nameAr && <span className="text-xs text-neutral-400 hidden sm:inline">({item.nameAr})</span>}
                              {item.isPopular && <span className="text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full font-semibold flex items-center gap-0.5"><Star className="w-2.5 h-2.5" />Pop</span>}
                              {item.isNew && <span className="text-[10px] bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded-full font-semibold flex items-center gap-0.5"><Sparkles className="w-2.5 h-2.5" />New</span>}
                              {item.isSpicy && <span className="text-[10px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full font-semibold flex items-center gap-0.5"><Flame className="w-2.5 h-2.5" />Spicy</span>}
                              {item.isVegetarian && <span className="text-[10px] bg-lime-100 text-lime-700 px-1.5 py-0.5 rounded-full font-semibold flex items-center gap-0.5"><Leaf className="w-2.5 h-2.5" />Veg</span>}
                              {item.allergens && item.allergens.split(",").map(a => a.trim()).filter(Boolean).map(a => {
                                const al = ALLERGENS.find(x => x.id === a)
                                return al ? <span key={a} title={al.label} className="text-[10px] bg-orange-50 text-orange-600 px-1 py-0.5 rounded-full">{al.icon}</span> : null
                              })}
                            </div>
                            {item.description && <p className="text-xs text-neutral-400 mt-0.5 truncate">{item.description}</p>}
                          </div>

                          <div className="flex items-center gap-1.5 ml-2">
                            <span className="text-sm font-bold text-neutral-900 whitespace-nowrap mr-1">{item.price.toFixed(3)} <span className="text-xs font-normal text-neutral-400">DT</span></span>

                            {/* Badge toggles */}
                            <button onClick={() => toggleBadge(item, "isPopular")} title="Populaire"
                              className={`p-1.5 rounded-lg transition ${item.isPopular ? "bg-amber-100 text-amber-600" : "text-neutral-300 hover:text-amber-500 hover:bg-amber-50"}`}>
                              <Star className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => toggleBadge(item, "isNew")} title="Nouveau"
                              className={`p-1.5 rounded-lg transition ${item.isNew ? "bg-emerald-100 text-emerald-600" : "text-neutral-300 hover:text-emerald-500 hover:bg-emerald-50"}`}>
                              <Sparkles className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => toggleBadge(item, "isSpicy")} title="Pimenté"
                              className={`p-1.5 rounded-lg transition ${item.isSpicy ? "bg-red-100 text-red-500" : "text-neutral-300 hover:text-red-500 hover:bg-red-50"}`}>
                              <Flame className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => toggleBadge(item, "isVegetarian")} title="Végétarien"
                              className={`p-1.5 rounded-lg transition ${item.isVegetarian ? "bg-lime-100 text-lime-600" : "text-neutral-300 hover:text-lime-600 hover:bg-lime-50"}`}>
                              <Leaf className="w-3.5 h-3.5" />
                            </button>

                            {/* Edit */}
                            <button onClick={() => startEditItem(item)}
                              className="p-1.5 text-neutral-300 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition opacity-0 group-hover:opacity-100">
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>

                            {/* Available toggle */}
                            <button onClick={() => toggleItem(item)} title={item.isAvailable ? "Désactiver" : "Activer"}
                              className={`flex items-center transition ${item.isAvailable ? "text-emerald-500 hover:text-emerald-600" : "text-stone-300 hover:text-stone-500"}`}>
                              {item.isAvailable ? <ToggleRight className="w-6 h-6" /> : <ToggleLeft className="w-6 h-6" />}
                            </button>

                            {/* Delete */}
                            <button onClick={() => deleteItem(item.id)}
                              className="p-1.5 text-neutral-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition opacity-0 group-hover:opacity-100">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                  {cat.items.length === 0 && (
                    <div className="py-8 text-center text-sm text-neutral-400">
                      Aucun plat — Cliquez \« + Plat \» pour commencer.
                    </div>
                  )}
                </div>
              </div>
            ))}

            {restaurant.categories.length === 0 && (
              <div className="text-center py-20 text-neutral-500 bg-white rounded-2xl border border-stone-200">
                <div className="w-16 h-16 bg-stone-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <LayoutGrid className="w-8 h-8 text-neutral-300" />
                </div>
                <p className="font-semibold text-neutral-700">{T.noCategories}</p>
                <p className="text-sm text-neutral-400 mt-1">{T.noCategoriesDesc}</p>
              </div>
            )}
          </div>
        )}

        {/* ── QR Tab ── */}
        {tab === "qr" && (
          <QrTab restaurant={restaurant} menuUrl={menuUrl} whatsappUrl={whatsappUrl} lang={lang} />
        )}

        {/* ── Settings Tab ── */}
        {tab === "settings" && (
          <div className="bg-white rounded-2xl border border-stone-200 p-6 space-y-5">
            <h2 className="font-bold text-lg text-neutral-900 flex items-center gap-2">
              <Settings className="w-5 h-5 text-neutral-500" />
              {T.settingsTitle}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-neutral-700">{T.restaurantName}</label>
                <input defaultValue={restaurant.name} onBlur={(e) => updateSettings({ name: e.target.value })} className={`mt-1.5 ${inputClass}`} />
              </div>
              <div>
                <label className="text-sm font-medium text-neutral-700">{T.restaurantNameAr}</label>
                <input defaultValue={restaurant.nameAr || ""} dir="rtl" onBlur={(e) => updateSettings({ nameAr: e.target.value })} className={`mt-1.5 ${inputClass}`} />
              </div>
              <div>
                <label className="text-sm font-medium text-neutral-700 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-neutral-400" /> {T.phone}
                </label>
                <input defaultValue={restaurant.phone || ""} onBlur={(e) => updateSettings({ phone: e.target.value })} className={`mt-1.5 ${inputClass}`} placeholder="+216 XX XXX XXX" />
              </div>
              <div>
                <label className="text-sm font-medium text-neutral-700">{T.address}</label>
                <input defaultValue={restaurant.address || ""} onBlur={(e) => updateSettings({ address: e.target.value })} className={`mt-1.5 ${inputClass}`} />
              </div>
              <div>
                <label className="text-sm font-medium text-neutral-700 flex items-center gap-1.5">
                  <Wifi className="w-3.5 h-3.5 text-neutral-400" /> {T.wifi}
                </label>
                <input defaultValue={restaurant.wifiPassword || ""} onBlur={(e) => updateSettings({ wifiPassword: e.target.value })} className={`mt-1.5 ${inputClass}`} placeholder={lang === "ar" ? "يظهر على القائمة" : lang === "en" ? "Shown on menu" : "Affiché sur le menu"} />
              </div>
              <div>
                <label className="text-sm font-medium text-neutral-700">{T.themeColor}</label>
                <div className="mt-1.5 flex items-center gap-3">
                  <input type="color" defaultValue={restaurant.themeColor} onChange={(e) => updateSettings({ themeColor: e.target.value })}
                    className="w-10 h-10 rounded-xl cursor-pointer border border-stone-200 p-0.5" />
                  <span className="text-sm text-neutral-500 font-mono">{restaurant.themeColor}</span>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-neutral-700 flex items-center gap-1.5">
                  <Instagram className="w-3.5 h-3.5 text-neutral-400" /> Instagram
                </label>
                <input defaultValue={restaurant.instagram || ""} onBlur={(e) => updateSettings({ instagram: e.target.value })} className={`mt-1.5 ${inputClass}`} placeholder="@votre_resto" />
              </div>
              <div>
                <label className="text-sm font-medium text-neutral-700">Facebook</label>
                <input defaultValue={restaurant.facebook || ""} onBlur={(e) => updateSettings({ facebook: e.target.value })} className={`mt-1.5 ${inputClass}`} />
              </div>
            </div>

            {/* Logo upload */}
            <LogoUpload restaurant={restaurant} onUpdate={updateSettings} />

            <div className="flex items-center justify-between pt-4 border-t border-stone-100">
              <div>
                <span className="text-sm font-medium text-neutral-700">{T.showPrices}</span>
                <p className="text-xs text-neutral-400 mt-0.5">{T.showPricesDesc}</p>
              </div>
              <button onClick={() => updateSettings({ showPrices: !restaurant.showPrices })}
                className={`flex items-center transition ${restaurant.showPrices ? "text-emerald-500" : "text-stone-300"}`}>
                {restaurant.showPrices ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8" />}
              </button>
            </div>

            {/* Opening hours */}
            <OpeningHoursEditor restaurant={restaurant} onUpdate={updateSettings} />
          </div>
        )}
      </div>
    </div>
  )
}

/* ── QR Code Tab ── */
function QrTab({ restaurant, menuUrl, whatsappUrl, lang }: { restaurant: any; menuUrl: string; whatsappUrl: string; lang: Lang }) {
  const T = translations[lang].dashboard
  const [qrColor, setQrColor] = useState(restaurant.themeColor || "#78350F")
  const [qrBg, setQrBg] = useState("#FFFFFF")
  const [showLogo, setShowLogo] = useState(!!restaurant.logo)
  const [copied, setCopied] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const logoUrl = restaurant.logo || null
  const qrSrc = `/api/qr?size=600&data=${encodeURIComponent(menuUrl)}&color=${encodeURIComponent(qrColor)}&bg=${encodeURIComponent(qrBg)}`

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const qrImg = new Image()
    qrImg.crossOrigin = "anonymous"
    qrImg.onload = () => {
      canvas.width = 600
      canvas.height = 600
      ctx.drawImage(qrImg, 0, 0, 600, 600)

      if (showLogo && logoUrl) {
        const logo = new Image()
        logo.crossOrigin = "anonymous"
        logo.onload = () => {
          const logoSize = 90
          const gapRadius = logoSize / 2 + 20
          // Clear white circle gap — so QR data isn't hidden
          ctx.beginPath()
          ctx.arc(300, 300, gapRadius, 0, Math.PI * 2)
          ctx.fillStyle = qrBg
          ctx.fill()
          // Subtle ring border
          ctx.beginPath()
          ctx.arc(300, 300, gapRadius, 0, Math.PI * 2)
          ctx.strokeStyle = qrColor + "25"
          ctx.lineWidth = 2
          ctx.stroke()
          // Draw logo clipped in circle
          ctx.save()
          ctx.beginPath()
          ctx.arc(300, 300, logoSize / 2, 0, Math.PI * 2)
          ctx.clip()
          ctx.drawImage(logo, 300 - logoSize / 2, 300 - logoSize / 2, logoSize, logoSize)
          ctx.restore()
          // Logo border ring
          ctx.beginPath()
          ctx.arc(300, 300, logoSize / 2 + 2, 0, Math.PI * 2)
          ctx.strokeStyle = qrColor
          ctx.lineWidth = 2.5
          ctx.stroke()
        }
        logo.src = logoUrl
      }
    }
    qrImg.src = qrSrc
  }, [qrSrc, showLogo, logoUrl, qrColor, qrBg])

  const downloadQR = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const link = document.createElement("a")
    link.download = `menuti-${restaurant.slug}-qr.png`
    link.href = canvas.toDataURL("image/png")
    link.click()
  }

  const printQR = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const dataUrl = canvas.toDataURL("image/png")
    const w = window.open("", "_blank")
    if (!w) return
    w.document.write(`<!DOCTYPE html><html><head><title>QR - ${restaurant.name}</title><style>*{margin:0;padding:0;box-sizing:border-box}body{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;font-family:Arial,sans-serif;padding:40px}img{width:300px;height:300px;margin:20px 0}h1{font-size:24px}p{color:#666;font-size:14px;margin-top:4px}.url{font-size:10px;color:#aaa;margin-top:12px}.box{border:2px dashed #ddd;padding:40px;border-radius:16px;text-align:center}@media print{.no-print{display:none!important}}</style></head><body><div class="box"><h1>${restaurant.name}</h1>${restaurant.nameAr ? "<p>" + restaurant.nameAr + "</p>" : ""}<img src="${dataUrl}" /><p>Scannez pour voir notre menu</p><p class="url">${menuUrl}</p></div><br><button class="no-print" onclick="window.print()" style="padding:12px 40px;font-size:14px;cursor:pointer;border:2px solid #333;background:white;border-radius:10px;font-weight:bold">Imprimer</button></body></html>`)
    w.document.close()
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center">
        <QrCode className="w-8 h-8 text-amber-600 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-neutral-900 mb-1">{T.qrTitle}</h2>
        <p className="text-sm text-neutral-500 mb-6">{T.qrSubtitle}</p>

        <div className="inline-block p-4 rounded-3xl shadow-lg" style={{ backgroundColor: qrBg, border: `3px solid ${qrColor}20` }}>
          <canvas ref={canvasRef} width={600} height={600} className="w-[250px] h-[250px] rounded-xl" />
        </div>

        <div className="mt-6 max-w-md mx-auto">
          <div className="flex items-center gap-2 bg-stone-50 border border-stone-200 rounded-xl p-2">
            <code className="flex-1 text-sm text-neutral-600 font-mono text-left pl-2 truncate">{menuUrl}</code>
            <button onClick={() => { navigator.clipboard.writeText(menuUrl); setCopied(true); setTimeout(() => setCopied(false), 2000) }}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition ${copied ? "bg-emerald-500 text-white" : "bg-neutral-900 text-white hover:bg-neutral-800"}`}>
              {copied ? <><Check className="w-3.5 h-3.5" /> {lang === "ar" ? "تم النسخ" : lang === "en" ? "Copied" : "Copié"}</> : <><Copy className="w-3.5 h-3.5" /> {lang === "ar" ? "نسخ" : lang === "en" ? "Copy" : "Copier"}</>}
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-xl mx-auto">
          <button onClick={downloadQR}
            className="flex flex-col items-center gap-2 p-4 bg-stone-100 text-neutral-700 rounded-xl text-xs font-semibold hover:bg-stone-200 transition">
            <Download className="w-5 h-5" /> {T.qrDownload}
          </button>
          <button onClick={printQR}
            className="flex flex-col items-center gap-2 p-4 bg-neutral-900 text-white rounded-xl text-xs font-semibold hover:bg-neutral-800 transition">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
            {T.qrPrint}
          </button>
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer"
            className="flex flex-col items-center gap-2 p-4 bg-[#25D366] text-white rounded-xl text-xs font-semibold hover:bg-[#20b558] transition">
            <Share2 className="w-5 h-5" /> {T.qrWhatsapp}
          </a>
          <Link href={`/menu/${restaurant.slug}`} target="_blank"
            className="flex flex-col items-center gap-2 p-4 bg-amber-50 text-amber-700 rounded-xl text-xs font-semibold hover:bg-amber-100 transition">
            <Eye className="w-5 h-5" /> {T.qrPreview}
          </Link>
        </div>
      </div>

      {/* Customization */}
      <div className="bg-white rounded-2xl border border-stone-200 p-6">
        <h3 className="font-bold text-neutral-900 mb-4 flex items-center gap-2">
          <Settings className="w-4 h-4 text-neutral-500" /> {T.qrCustomize}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="text-sm font-medium text-neutral-700 block mb-2">{T.qrColor}</label>
            <div className="flex items-center gap-3">
              <input type="color" value={qrColor} onChange={(e) => setQrColor(e.target.value)}
                className="w-10 h-10 rounded-lg cursor-pointer border border-stone-200" />
              <div className="flex gap-1.5 flex-wrap">
                {["#78350F", "#1c1917", "#1e3a5f", "#14532d", "#7c2d12", "#4c1d95"].map((c) => (
                  <button key={c} onClick={() => setQrColor(c)}
                    className={`w-7 h-7 rounded-full border-2 transition ${qrColor === c ? "border-neutral-900 scale-110" : "border-transparent hover:scale-105"}`}
                    style={{ backgroundColor: c }} />
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-neutral-700 block mb-2">{T.qrBg}</label>
            <div className="flex items-center gap-3">
              <input type="color" value={qrBg} onChange={(e) => setQrBg(e.target.value)}
                className="w-10 h-10 rounded-lg cursor-pointer border border-stone-200" />
              <div className="flex gap-1.5 flex-wrap">
                {["#FFFFFF", "#FEF3C7", "#F0FDF4", "#EFF6FF", "#FAF5FF", "#FFF1F2"].map((c) => (
                  <button key={c} onClick={() => setQrBg(c)}
                    className={`w-7 h-7 rounded-full border-2 transition ${qrBg === c ? "border-neutral-900 scale-110" : "border-stone-300 hover:scale-105"}`}
                    style={{ backgroundColor: c }} />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Logo checkbox */}
        <div className="mt-5 pt-5 border-t border-stone-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {logoUrl ? (
                <img src={logoUrl} alt="Logo" className="w-8 h-8 rounded-full object-cover border border-stone-200" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center">
                  <Plus className="w-3.5 h-3.5 text-stone-400" />
                </div>
              )}
              <div>
                <p className="text-sm font-medium text-neutral-700">{T.logoCenter}</p>
                <p className="text-[11px] text-neutral-400">
                  {logoUrl ? T.logoCurrentSettings : T.logoAddFirst}
                </p>
              </div>
            </div>
            <button
              onClick={() => { if (logoUrl) setShowLogo(!showLogo) }}
              disabled={!logoUrl}
              className={`flex items-center transition ${!logoUrl ? "opacity-30 cursor-not-allowed" : ""} ${showLogo && logoUrl ? "text-emerald-500" : "text-stone-300"}`}>
              {showLogo && logoUrl ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── Logo Upload with progress ── */
function LogoUpload({ restaurant, onUpdate }: { restaurant: any; onUpdate: (u: any) => void }) {
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)

  const handleUpload = async (file: File) => {
    if (!file) return
    // Check size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert("Le fichier est trop volumineux (max 5 Mo)")
      return
    }

    setUploading(true)
    setProgress(10)

    try {
      // Compress on client side using canvas
      const compressed = await compressImage(file, 400, 0.8)
      setProgress(50)

      const fd = new FormData()
      fd.append("file", compressed)
      const res = await fetch("/api/upload", { method: "POST", body: fd })
      setProgress(80)
      const data = await res.json()
      if (data.url) {
        setProgress(100)
        onUpdate({ logo: data.url })
      } else {
        alert("Erreur: " + (data.error || "Upload impossible"))
      }
    } catch (e: any) {
      alert("Erreur: " + e.message)
    } finally {
      setTimeout(() => { setUploading(false); setProgress(0) }, 500)
    }
  }

  return (
    <div className="pt-4 border-t border-stone-100">
      <label className="text-sm font-medium text-neutral-700 block mb-3">Logo du restaurant</label>
      <div className="flex items-center gap-4">
        {restaurant.logo ? (
          <div className="relative">
            <img src={restaurant.logo} alt="Logo" className="w-16 h-16 rounded-xl object-cover border-2 border-amber-200" />
            <button onClick={() => onUpdate({ logo: null })}
              className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition">
              <X className="w-3 h-3" />
            </button>
          </div>
        ) : (
          <div className="w-16 h-16 rounded-xl bg-stone-100 border-2 border-dashed border-stone-300 flex items-center justify-center">
            {uploading ? (
              <div className="w-5 h-5 border-2 border-amber-600 border-t-transparent rounded-full animate-spin" />
            ) : (
              <Plus className="w-5 h-5 text-stone-400" />
            )}
          </div>
        )}
        <div className="flex-1">
          <label className={`px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition inline-block ${uploading ? "bg-stone-200 text-stone-500 pointer-events-none" : "bg-amber-50 text-amber-700 hover:bg-amber-100"}`}>
            {uploading ? "Upload en cours..." : restaurant.logo ? "Changer le logo" : "Ajouter un logo"}
            <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" disabled={uploading}
              onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUpload(f); e.target.value = "" }} />
          </label>
          <p className="text-[10px] text-neutral-400 mt-1.5">PNG, JPG ou WebP. Max 5 Mo. Visible sur le menu.</p>
          {uploading && (
            <div className="mt-2 h-1.5 bg-stone-200 rounded-full overflow-hidden w-full max-w-[200px]">
              <div className="h-full bg-amber-600 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/* ── Opening Hours Editor ── */
function OpeningHoursEditor({ restaurant, onUpdate }: { restaurant: any; onUpdate: (u: any) => void }) {
  const defaultHours: Record<string, { open: string; close: string; closed: boolean }> = {}
  DAYS.forEach(d => { defaultHours[d.key] = { open: "08:00", close: "22:00", closed: false } })

  const [hours, setHours] = useState<Record<string, { open: string; close: string; closed: boolean }>>(() => {
    try {
      if (restaurant.openingHours) {
        const parsed = JSON.parse(restaurant.openingHours)
        const merged = { ...defaultHours }
        DAYS.forEach(d => {
          if (parsed[d.key]) merged[d.key] = { open: parsed[d.key].open || "08:00", close: parsed[d.key].close || "22:00", closed: !!parsed[d.key].closed }
        })
        return merged
      }
    } catch {}
    return defaultHours
  })
  const [saved, setSaved] = useState(false)

  const save = async () => {
    await onUpdate({ openingHours: JSON.stringify(hours) })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="pt-4 border-t border-stone-100">
      <div className="flex items-center justify-between mb-3">
        <div>
          <span className="text-sm font-medium text-neutral-700 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-neutral-400" /> {"Horaires d'ouverture"}
          </span>
          <p className="text-xs text-neutral-400 mt-0.5">{"Affichés sur le menu public"}</p>
        </div>
        <button onClick={save}
          className={`text-xs px-3 py-1.5 rounded-lg font-medium transition ${saved ? "bg-emerald-100 text-emerald-700" : "bg-amber-50 text-amber-700 hover:bg-amber-100"}`}>
          {saved ? "Sauvegardé ✓" : "Sauvegarder"}
        </button>
      </div>
      <div className="space-y-2">
        {DAYS.map(d => (
          <div key={d.key} className="flex items-center gap-2 text-sm">
            <span className="w-24 text-neutral-600 font-medium text-xs">{d.labelFr}</span>
            <input type="time" value={hours[d.key].open} disabled={hours[d.key].closed}
              onChange={e => setHours(h => ({ ...h, [d.key]: { ...h[d.key], open: e.target.value } }))}
              className="h-8 px-2 border border-stone-200 bg-stone-50 rounded-lg text-xs outline-none focus:ring-1 focus:ring-amber-500 disabled:opacity-40" />
            <span className="text-neutral-400 text-xs">—</span>
            <input type="time" value={hours[d.key].close} disabled={hours[d.key].closed}
              onChange={e => setHours(h => ({ ...h, [d.key]: { ...h[d.key], close: e.target.value } }))}
              className="h-8 px-2 border border-stone-200 bg-stone-50 rounded-lg text-xs outline-none focus:ring-1 focus:ring-amber-500 disabled:opacity-40" />
            <label className="flex items-center gap-1 text-xs text-neutral-500 cursor-pointer ml-1">
              <input type="checkbox" checked={hours[d.key].closed}
                onChange={e => setHours(h => ({ ...h, [d.key]: { ...h[d.key], closed: e.target.checked } }))}
                className="w-3 h-3 accent-red-500" />
              {"Fermé"}
            </label>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ── Compress image on client ── */
function compressImage(file: File, maxSize: number, quality: number): Promise<File> {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement("canvas")
      let w = img.width, h = img.height
      if (w > maxSize || h > maxSize) {
        if (w > h) { h = (h / w) * maxSize; w = maxSize }
        else { w = (w / h) * maxSize; h = maxSize }
      }
      canvas.width = w
      canvas.height = h
      canvas.getContext("2d")!.drawImage(img, 0, 0, w, h)
      canvas.toBlob((blob) => {
        resolve(new File([blob!], file.name.replace(/\.\w+$/, ".jpg"), { type: "image/jpeg" }))
      }, "image/jpeg", quality)
    }
    img.src = URL.createObjectURL(file)
  })
}
