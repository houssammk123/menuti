"use client"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { LogoIcon } from "@/components/logo"
import { Users, Store, LayoutGrid, UtensilsCrossed, Eye, ExternalLink, LogOut, RefreshCw } from "lucide-react"

type RestaurantRow = {
  id: string; name: string; slug: string; ownerEmail: string; ownerName: string
  itemsCount: number; categoriesCount: number; isActive: boolean; createdAt: string; hits: number
}
type Stats = {
  totalUsers: number; totalRestaurants: number; totalCategories: number; totalItems: number
  totalHits: number; restaurants: RestaurantRow[]
}

export default function AdminPage() {
  const router = useRouter()
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const load = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/stats")
      if (res.status === 401) { router.push("/login"); return }
      if (res.status === 403) { setError("Accès refusé — compte admin requis"); setLoading(false); return }
      const data = await res.json()
      setStats(data)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load() }, [])

  const formatDate = (d: string) => new Date(d).toLocaleDateString("fr-TN", { day: "2-digit", month: "short", year: "numeric" })

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-stone-50">
      <div className="text-center">
        <div className="animate-spin w-10 h-10 border-2 border-amber-600 border-t-transparent rounded-full mx-auto mb-3" />
        <p className="text-sm text-neutral-400">Chargement du panneau admin...</p>
      </div>
    </div>
  )

  if (error) return (
    <div className="min-h-screen flex items-center justify-center bg-stone-50 px-4">
      <div className="text-center max-w-sm">
        <p className="text-red-600 font-semibold text-lg mb-2">Erreur</p>
        <p className="text-neutral-500 text-sm mb-6">{error}</p>
        <Link href="/login" className="px-6 py-3 bg-neutral-900 text-white rounded-xl text-sm font-semibold hover:bg-neutral-800 transition">
          Se connecter
        </Link>
      </div>
    </div>
  )

  if (!stats) return null

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <header className="bg-white border-b border-stone-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <LogoIcon size={28} />
            <span className="font-bold text-neutral-900 text-sm">Menuti</span>
            <span className="bg-red-100 text-red-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">Admin</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={load}
              className="flex items-center gap-1.5 text-xs text-neutral-500 hover:text-neutral-700 px-3 py-1.5 rounded-lg hover:bg-stone-100 transition">
              <RefreshCw className="w-3.5 h-3.5" /> Actualiser
            </button>
            <Link href="/dashboard"
              className="flex items-center gap-1.5 text-xs text-amber-700 font-semibold hover:text-amber-800 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 rounded-lg transition">
              Dashboard
            </Link>
            <button onClick={() => { document.cookie = "menuti_token=; Max-Age=0; path=/"; router.push("/login") }}
              className="flex items-center gap-1.5 text-xs text-neutral-400 hover:text-red-500 px-3 py-1.5 rounded-lg hover:bg-red-50 transition">
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-neutral-900">{"Panneau d'administration"}</h1>
          <p className="text-sm text-neutral-500 mt-1">لوحة الإدارة — Vue globale de la plateforme Menuti</p>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-8">
          {[
            { label: "Utilisateurs", labelAr: "مستخدمون", value: stats.totalUsers, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
            { label: "Restaurants", labelAr: "مطاعم", value: stats.totalRestaurants, icon: Store, color: "text-amber-600", bg: "bg-amber-50" },
            { label: "Catégories", labelAr: "فئات", value: stats.totalCategories, icon: LayoutGrid, color: "text-purple-600", bg: "bg-purple-50" },
            { label: "Plats", labelAr: "أطباق", value: stats.totalItems, icon: UtensilsCrossed, color: "text-emerald-600", bg: "bg-emerald-50" },
            { label: "Visites totales", labelAr: "زيارات", value: stats.totalHits, icon: Eye, color: "text-rose-600", bg: "bg-rose-50" },
          ].map((s) => (
            <div key={s.label} className={`${s.bg} rounded-2xl p-4 border border-stone-200/50`}>
              <s.icon className={`w-5 h-5 ${s.color} mb-2`} />
              <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
              <p className="text-xs text-neutral-600 font-medium">{s.label}</p>
              <p className="text-[10px] text-neutral-400">{s.labelAr}</p>
            </div>
          ))}
        </div>

        {/* Restaurants table */}
        <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-stone-100">
            <h2 className="font-bold text-neutral-900">Tous les restaurants ({stats.restaurants.length})</h2>
            <p className="text-xs text-neutral-400 mt-0.5">جميع المطاعم</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stone-100 bg-stone-50/50">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wide">Restaurant</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wide">Propriétaire</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wide">Plats</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wide">Visites</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wide">Date</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wide">Statut</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {stats.restaurants.map((r) => (
                  <tr key={r.id} className="hover:bg-stone-50/50 transition-colors">
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-semibold text-neutral-900">{r.name}</p>
                        <p className="text-xs text-neutral-400 font-mono">{r.slug}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <p className="text-neutral-700">{r.ownerName}</p>
                        <p className="text-xs text-neutral-400">{r.ownerEmail}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="text-sm font-bold text-neutral-900">{r.itemsCount}</span>
                      <span className="text-xs text-neutral-400 ml-1">/ {r.categoriesCount} cat.</span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="flex items-center justify-center gap-1 text-sm font-semibold text-rose-600">
                        <Eye className="w-3.5 h-3.5" /> {r.hits}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-neutral-500">{formatDate(r.createdAt)}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-full ${r.isActive ? "bg-emerald-100 text-emerald-700" : "bg-stone-100 text-stone-500"}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${r.isActive ? "bg-emerald-500" : "bg-stone-400"}`} />
                        {r.isActive ? "Actif" : "Inactif"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/menu/${r.slug}`} target="_blank"
                        className="p-1.5 text-neutral-300 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition inline-flex"
                        title="Voir le menu">
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {stats.restaurants.length === 0 && (
              <div className="py-12 text-center text-neutral-400 text-sm">Aucun restaurant</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
