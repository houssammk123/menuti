"use client"
import { useState, useEffect, useRef } from "react"
import { Search, X, Star, Flame, Leaf, Sparkles, Phone, Wifi, Bell, Instagram, Share2, Copy, Check, Moon, Sun, ChevronUp } from "lucide-react"
import type { Lang } from "@/lib/i18n"
import { translations } from "@/lib/i18n"

type MenuItem = {
  id: string; name: string; nameAr?: string | null; description?: string | null
  descriptionAr?: string | null; price: number; image?: string | null; allergens?: string | null
  isAvailable: boolean; isPopular: boolean; isNew: boolean; isSpicy: boolean; isVegetarian: boolean
}

const ALLERGEN_ICONS: Record<string, { icon: string; labelFr: string; labelAr: string; labelEn: string }> = {
  gluten:  { icon: "🌾", labelFr: "Gluten",  labelAr: "غلوتين", labelEn: "Gluten" },
  lait:    { icon: "🥛", labelFr: "Lait",    labelAr: "حليب",   labelEn: "Milk" },
  noix:    { icon: "🥜", labelFr: "Noix",    labelAr: "مكسرات", labelEn: "Nuts" },
  oeufs:   { icon: "🥚", labelFr: "Oeufs",   labelAr: "بيض",    labelEn: "Eggs" },
  poisson: { icon: "🐟", labelFr: "Poisson", labelAr: "سمك",    labelEn: "Fish" },
  soja:    { icon: "🫘", labelFr: "Soja",    labelAr: "صويا",   labelEn: "Soy" },
}
type Category = { id: string; name: string; nameAr?: string | null; icon?: string | null; items: MenuItem[] }
type Restaurant = {
  name: string; nameAr?: string | null; slug: string; phone?: string | null; address?: string | null
  themeColor: string; currency: string; showPrices: boolean; wifiPassword?: string | null
  instagram?: string | null; facebook?: string | null; openingHours?: string | null; categories: Category[]
}

function getOpenStatus(openingHours: string | null | undefined): { isOpen: boolean; todayHours: string | null } {
  if (!openingHours) return { isOpen: false, todayHours: null }
  try {
    const data = JSON.parse(openingHours)
    const dayKeys = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"]
    const now = new Date()
    const dayKey = dayKeys[now.getDay()]
    const day = data[dayKey]
    if (!day || day.closed) return { isOpen: false, todayHours: null }
    const [openH, openM] = day.open.split(":").map(Number)
    const [closeH, closeM] = day.close.split(":").map(Number)
    const current = now.getHours() * 60 + now.getMinutes()
    const openMin = openH * 60 + openM
    const closeMin = closeH * 60 + closeM
    const isOpen = current >= openMin && current < closeMin
    return { isOpen, todayHours: `${day.open} – ${day.close}` }
  } catch { return { isOpen: false, todayHours: null } }
}

export default function MenuClient({ restaurant }: { restaurant: Restaurant }) {
  const [lang, setLang] = useState<Lang>("fr")
  const [darkMode, setDarkMode] = useState(false)
  const [activeCategory, setActiveCategory] = useState<string | null>(restaurant.categories[0]?.id || null)
  const [searchQuery, setSearchQuery] = useState("")
  const [waiterAlert, setWaiterAlert] = useState(false)
  const [wifiCopied, setWifiCopied] = useState(false)
  const [linkCopied, setLinkCopied] = useState(false)
  const [showBackToTop, setShowBackToTop] = useState(false)
  const [collapsedCategories, setCollapsedCategories] = useState<Set<string>>(new Set())
  const tabsRef = useRef<HTMLDivElement>(null)
  const isAr = lang === "ar"
  const T = translations[lang].menu

  const toggleCollapse = (catId: string) => {
    setCollapsedCategories(prev => {
      const next = new Set(prev)
      if (next.has(catId)) next.delete(catId)
      else next.add(catId)
      return next
    })
  }

  const menuUrl = typeof window !== "undefined" ? window.location.href : `https://menu.comwarm.shop/menu/${restaurant.slug}`

  // Back-to-top visibility
  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 400)
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  // Scroll spy — IntersectionObserver
  useEffect(() => {
    if (searchQuery) return
    const observers: IntersectionObserver[] = []
    const catIds = restaurant.categories.map(c => c.id)
    catIds.forEach(catId => {
      const el = document.getElementById(`cat-${catId}`)
      if (!el) return
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setActiveCategory(catId)
            if (tabsRef.current) {
              const btn = tabsRef.current.querySelector(`[data-cat="${catId}"]`) as HTMLElement
              if (btn) btn.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" })
            }
          }
        },
        { rootMargin: "-30% 0px -60% 0px", threshold: 0 }
      )
      obs.observe(el)
      observers.push(obs)
    })
    return () => observers.forEach(o => o.disconnect())
  }, [restaurant.categories, searchQuery])

  const available = (items: MenuItem[]) => items.filter((i) => i.isAvailable)
  const t = (fr: string | null | undefined, ar: string | null | undefined) => isAr && ar ? ar : fr || ""
  const tAllergen = (info: { labelFr: string; labelAr: string; labelEn: string }) => {
    if (lang === "ar") return info.labelAr
    if (lang === "en") return info.labelEn
    return info.labelFr
  }

  const filteredCategories = restaurant.categories.map((cat) => ({
    ...cat,
    items: searchQuery
      ? available(cat.items).filter((i) =>
          i.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (i.nameAr || "").includes(searchQuery) ||
          (i.description || "").toLowerCase().includes(searchQuery.toLowerCase())
        )
      : available(cat.items),
  })).filter((cat) => !searchQuery || cat.items.length > 0)

  const callWaiter = () => {
    setWaiterAlert(true)
    setTimeout(() => setWaiterAlert(false), 3000)
  }

  const copyWifi = () => {
    if (restaurant.wifiPassword) {
      navigator.clipboard.writeText(restaurant.wifiPassword)
      setWifiCopied(true)
      setTimeout(() => setWifiCopied(false), 2000)
    }
  }

  const shareMenu = async () => {
    const shareText = lang === "ar" ? `اكتشف قائمة ${restaurant.name}` : lang === "en" ? `Discover the menu of ${restaurant.name}` : `Découvrez le menu de ${restaurant.name}`
    const shareData = { title: restaurant.name, text: shareText, url: menuUrl }
    if (navigator.share) {
      try { await navigator.share(shareData) } catch {}
    } else {
      navigator.clipboard.writeText(menuUrl)
      setLinkCopied(true)
      setTimeout(() => setLinkCopied(false), 2000)
    }
  }

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" })

  const handleCategoryClick = (catId: string) => {
    setActiveCategory(catId)
    const el = document.getElementById(`cat-${catId}`)
    if (el) {
      const offset = 120
      const top = el.getBoundingClientRect().top + window.scrollY - offset
      window.scrollTo({ top, behavior: "smooth" })
    }
    // scroll tab into view
    if (tabsRef.current) {
      const btn = tabsRef.current.querySelector(`[data-cat="${catId}"]`) as HTMLElement
      if (btn) btn.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" })
    }
  }

  const bg = darkMode ? "bg-gray-950" : "bg-stone-50"
  const cardBg = darkMode ? "bg-gray-900 border-gray-800" : "bg-white border-stone-200/80"
  const textPrimary = darkMode ? "text-gray-100" : "text-neutral-900"
  const textSecondary = darkMode ? "text-gray-400" : "text-neutral-500"
  const textMuted = darkMode ? "text-gray-500" : "text-neutral-400"
  const tabsBg = darkMode ? "bg-gray-900 border-gray-800" : "bg-white border-stone-100"
  const searchBg = darkMode ? "bg-gray-900 border-gray-800" : "bg-white border-stone-200"
  const inputBg = darkMode ? "bg-gray-800 border-gray-700 text-gray-100 placeholder-gray-500" : "bg-stone-50 border-stone-200 text-neutral-900"
  const dividerColor = darkMode ? "divide-gray-800" : "divide-stone-100"
  const footerBg = darkMode ? "bg-gray-900 border-gray-800" : "bg-white border-stone-200"

  return (
    <div className={`min-h-screen ${bg} transition-colors duration-300`} dir={isAr ? "rtl" : "ltr"}>

      {/* ── Header ── */}
      <header className="relative text-white overflow-hidden" style={{ minHeight: "200px" }}>
        {/* Background layers */}
        <div className="absolute inset-0" style={{ backgroundColor: restaurant.themeColor }} />
        <div className="absolute inset-0 bg-gradient-to-b from-black/0 via-black/20 to-black/60" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_35%,rgba(255,255,255,0.18),transparent_65%)]" />
        {/* Subtle dot pattern */}
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.6) 1px, transparent 1px)", backgroundSize: "24px 24px" }} />

        {/* Top action buttons */}
        <div className={`absolute top-4 flex gap-2 z-20 ${isAr ? "left-4" : "right-4"}`}>
          {/* Dark mode toggle */}
          <button onClick={() => setDarkMode(!darkMode)}
            className="w-9 h-9 flex items-center justify-center bg-white/20 backdrop-blur-md text-white rounded-full hover:bg-white/30 transition border border-white/20"
            title={darkMode ? (lang === "ar" ? "الوضع الفاتح" : lang === "en" ? "Light mode" : "Mode clair") : (lang === "ar" ? "الوضع الداكن" : lang === "en" ? "Dark mode" : "Mode sombre")}>
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          {/* Share button */}
          <button onClick={shareMenu}
            className="w-9 h-9 flex items-center justify-center bg-white/20 backdrop-blur-md text-white rounded-full hover:bg-white/30 transition border border-white/20"
            title={T.share}>
            {linkCopied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
          </button>
          {/* Language switcher — 3 languages */}
          <div className="flex items-center bg-white/20 backdrop-blur-md rounded-full border border-white/20 overflow-hidden">
            {(["fr", "ar", "en"] as Lang[]).map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                className={`text-xs px-2.5 py-1.5 font-semibold transition ${lang === l ? "bg-white/30 text-white" : "text-white/70 hover:text-white hover:bg-white/20"}`}
              >
                {l === "fr" ? "FR" : l === "ar" ? "عربي" : "EN"}
              </button>
            ))}
          </div>
        </div>

        <div className="relative z-10 px-6 pt-14 pb-10 text-center">
          {/* Logo placeholder circle */}
          <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm border-2 border-white/30 flex items-center justify-center mx-auto mb-4 shadow-xl">
            <span className="text-2xl font-black text-white">{restaurant.name.charAt(0).toUpperCase()}</span>
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight drop-shadow-sm">{t(restaurant.name, restaurant.nameAr)}</h1>
          {restaurant.address && (
            <p className="text-sm opacity-80 mt-1.5 font-medium">{restaurant.address}</p>
          )}

          {/* Open/Closed badge */}
          {(() => {
            const { isOpen, todayHours } = getOpenStatus(restaurant.openingHours)
            if (!todayHours) return null
            return (
              <div className="inline-flex items-center gap-2 mt-3 px-3 py-1.5 rounded-full text-xs font-semibold bg-black/20 backdrop-blur-sm border border-white/20">
                <span className={`w-2 h-2 rounded-full ${isOpen ? "bg-emerald-400 animate-pulse" : "bg-red-400"}`} />
                <span className={isOpen ? "text-emerald-200" : "text-red-200"}>
                  {isOpen ? T.open : T.closed}
                </span>
                <span className="text-white/60">•</span>
                <span className="text-white/80">{todayHours}</span>
              </div>
            )
          })()}

          <div className="flex justify-center gap-2.5 mt-5 flex-wrap">
            {restaurant.phone && (
              <a href={`tel:${restaurant.phone}`}
                className="flex items-center gap-1.5 text-sm bg-white/15 backdrop-blur-sm px-4 py-2 rounded-full hover:bg-white/25 transition border border-white/15 font-medium shadow-sm">
                <Phone className="w-3.5 h-3.5" /> {restaurant.phone}
              </a>
            )}
            {restaurant.instagram && (
              <a href={`https://instagram.com/${restaurant.instagram.replace("@", "")}`} target="_blank"
                className="flex items-center gap-1.5 text-sm bg-white/15 backdrop-blur-sm px-4 py-2 rounded-full hover:bg-white/25 transition border border-white/15 font-medium shadow-sm">
                <Instagram className="w-3.5 h-3.5" /> {restaurant.instagram.startsWith("@") ? restaurant.instagram : `@${restaurant.instagram}`}
              </a>
            )}
          </div>

          {restaurant.wifiPassword && (
            <div className="mt-4 inline-flex items-center gap-2.5 bg-white/15 backdrop-blur-sm rounded-2xl px-5 py-2.5 border border-white/15 shadow-sm">
              <Wifi className="w-4 h-4 opacity-90 flex-shrink-0" />
              <div className="text-left">
                <p className="text-[10px] opacity-70 font-medium uppercase tracking-wider">WiFi</p>
                <p className="text-sm font-bold font-mono tracking-widest">{restaurant.wifiPassword}</p>
              </div>
              <button onClick={copyWifi}
                className="ml-1 w-7 h-7 flex items-center justify-center bg-white/20 hover:bg-white/35 rounded-full transition flex-shrink-0"
                title={T.copy}>
                {wifiCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          )}
        </div>
      </header>

      {/* ── Search bar ── */}
      <div className={`${searchBg} border-b px-4 py-3 transition-colors duration-300`}>
        <div className="max-w-lg mx-auto relative">
          <Search
            className="absolute top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 pointer-events-none"
            style={isAr ? { right: "0.875rem", left: "auto" } : { left: "0.875rem" }}
          />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={T.searchPlaceholder}
            className={`w-full h-11 ${isAr ? "pr-10 pl-10" : "pl-10 pr-10"} border rounded-2xl text-sm outline-none focus:ring-2 focus:border-transparent transition ${inputBg}`}
            style={{ ["--tw-ring-color" as any]: restaurant.themeColor }}
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery("")}
              className={`absolute top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 transition ${isAr ? "left-3" : "right-3"}`}>
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* ── Category tabs ── */}
      {!searchQuery && restaurant.categories.length > 1 && (
        <div className={`sticky top-0 z-40 ${tabsBg} shadow-sm border-b transition-colors duration-300`}>
          <div ref={tabsRef} className="flex overflow-x-auto no-scrollbar max-w-lg mx-auto">
            {restaurant.categories.map((cat) => {
              const count = available(cat.items).length
              const isActive = activeCategory === cat.id
              return (
                <button key={cat.id} data-cat={cat.id}
                  onClick={() => handleCategoryClick(cat.id)}
                  className="flex-shrink-0 px-4 py-3.5 text-sm font-medium border-b-[3px] transition-all duration-200 whitespace-nowrap flex items-center gap-1.5 relative"
                  style={{
                    borderColor: isActive ? restaurant.themeColor : "transparent",
                    color: isActive ? restaurant.themeColor : darkMode ? "#9ca3af" : "#737373",
                  }}
                >
                  {cat.icon && <span className="text-base">{cat.icon}</span>}
                  {t(cat.name, cat.nameAr)}
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full transition-all duration-200"
                    style={{
                      backgroundColor: isActive ? `${restaurant.themeColor}18` : darkMode ? "#374151" : "#f5f5f4",
                      color: isActive ? restaurant.themeColor : darkMode ? "#6b7280" : "#a3a3a3",
                    }}>
                    {count}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* ── Menu content ── */}
      <main className="max-w-lg mx-auto px-4 py-6 space-y-8 pb-32">
        {searchQuery && filteredCategories.length === 0 && (
          <div className="text-center py-20">
            <Search className={`w-12 h-12 mx-auto mb-4 ${textMuted} opacity-40`} />
            <p className={`font-semibold text-lg ${textPrimary}`}>{T.noResults}</p>
            <p className={`text-sm mt-1 ${textSecondary}`}>{T.noResultsHint}</p>
          </div>
        )}

        {filteredCategories.map((cat) => {
          const isCollapsed = collapsedCategories.has(cat.id)
          return (
          <section key={cat.id} id={`cat-${cat.id}`}>
            {/* Category header — tap to collapse */}
            <button
              onClick={() => toggleCollapse(cat.id)}
              className="w-full flex items-center gap-3 mb-5 text-left group"
              aria-expanded={!isCollapsed}
            >
              {cat.icon && (
                <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-xl flex-shrink-0"
                  style={{ backgroundColor: `${restaurant.themeColor}15` }}>
                  {cat.icon}
                </div>
              )}
              <div className="flex-1">
                <h2 className={`text-lg font-bold ${textPrimary}`}>{t(cat.name, cat.nameAr)}</h2>
                <p className={`text-xs ${textMuted} mt-0.5`}>
                  {cat.items.length} {cat.items.length > 1 ? T.plats : T.plat}
                </p>
              </div>
              <div className="h-px flex-1 ml-2"
                style={{ background: `linear-gradient(to right, ${restaurant.themeColor}30, transparent)` }} />
              <span className={`ml-2 transition-transform duration-300 ${textMuted} ${isCollapsed ? "rotate-180" : ""}`}
                style={{ fontSize: "14px" }}>
                ▲
              </span>
            </button>

            {/* Collapsible items with max-height transition */}
            <div
              className="overflow-hidden transition-all duration-300 ease-in-out"
              style={{ maxHeight: isCollapsed ? "0px" : "9999px", opacity: isCollapsed ? 0 : 1 }}
            >
            <div className={`rounded-3xl overflow-hidden border ${darkMode ? "border-gray-800" : "border-stone-200/60"} divide-y ${dividerColor}`}>
              {cat.items.map((item) => (
                <div key={item.id}
                  className={`${cardBg} hover:opacity-95 transition-all duration-200 group`}>
                  <div className="flex gap-4 p-4">
                    {item.image && (
                      <div className="flex-shrink-0 self-start">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-24 h-24 rounded-2xl object-cover shadow-sm group-hover:scale-[1.03] transition-transform duration-300"
                        />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <h3 className={`font-semibold text-[15px] leading-snug ${textPrimary}`}>
                            {t(item.name, item.nameAr)}
                          </h3>
                          {(isAr ? item.descriptionAr || item.description : item.description) && (
                            <p className={`text-xs ${textSecondary} mt-1.5 line-clamp-2 leading-relaxed`}>
                              {t(item.description, item.descriptionAr)}
                            </p>
                          )}

                          {/* Badges */}
                          <div className="flex gap-1.5 mt-2.5 flex-wrap">
                            {item.isPopular && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full"
                                style={{ backgroundColor: `${restaurant.themeColor}18`, color: restaurant.themeColor }}>
                                <Star className="w-2.5 h-2.5" />
                                {T.popular}
                              </span>
                            )}
                            {item.isNew && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">
                                <Sparkles className="w-2.5 h-2.5" />
                                {T.new}
                              </span>
                            )}
                            {item.isSpicy && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-red-50 text-red-600 px-2 py-0.5 rounded-full">
                                <Flame className="w-2.5 h-2.5" />
                                {T.spicy}
                              </span>
                            )}
                            {item.isVegetarian && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-lime-50 text-lime-700 px-2 py-0.5 rounded-full">
                                <Leaf className="w-2.5 h-2.5" />
                                {T.vegetarian}
                              </span>
                            )}
                          </div>
                          {/* Allergens */}
                          {item.allergens && item.allergens.split(",").map(a => a.trim()).filter(Boolean).length > 0 && (
                            <div className="flex gap-1 mt-2 flex-wrap items-center">
                              <span className={`text-[9px] uppercase tracking-wide font-semibold ${textMuted} mr-0.5`}>
                                {T.allergens}
                              </span>
                              {item.allergens.split(",").map(a => a.trim()).filter(Boolean).map(a => {
                                const info = ALLERGEN_ICONS[a]
                                if (!info) return null
                                return (
                                  <span key={a} title={tAllergen(info)}
                                    className={`inline-flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 rounded-full font-medium ${darkMode ? "bg-orange-900/30 text-orange-300" : "bg-orange-50 text-orange-700"}`}>
                                    {info.icon} {tAllergen(info)}
                                  </span>
                                )
                              })}
                            </div>
                          )}
                        </div>

                        {restaurant.showPrices && (
                          <div className="text-right flex-shrink-0 pt-0.5">
                            <div className="inline-flex flex-col items-end">
                              <span className="font-black text-[18px] leading-tight" style={{ color: restaurant.themeColor }}>
                                {item.price.toFixed(3)}
                              </span>
                              <span className="text-[10px] font-bold uppercase tracking-wider mt-0.5"
                                style={{ color: `${restaurant.themeColor}99` }}>
                                DT
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {cat.items.length === 0 && (
                <div className={`py-10 text-center text-sm ${textMuted} ${cardBg}`}>
                  {T.noItems}
                </div>
              )}
            </div>
            </div>{/* end collapsible */}
          </section>
          )
        })}
      </main>

      {/* ── Floating buttons ── */}
      <div className={`fixed bottom-6 ${isAr ? "left-4" : "right-4"} z-50 flex flex-col items-end gap-2`}>
        {/* Back to top */}
        {showBackToTop && (
          <button onClick={scrollToTop}
            className={`w-11 h-11 flex items-center justify-center rounded-full shadow-xl transition-all hover:scale-110 active:scale-95 border ${darkMode ? "bg-gray-800 text-gray-300 border-gray-700" : "bg-white text-neutral-600 border-stone-200"}`}>
            <ChevronUp className="w-5 h-5" />
          </button>
        )}
        {/* Waiter alert */}
        {waiterAlert && (
          <div className="bg-neutral-900 text-white text-xs px-4 py-2.5 rounded-xl shadow-xl animate-bounce font-medium">
            {isAr ? "تم استدعاء النادل \�\�" : "Serveur prévenu ! \�\�"}
          </div>
        )}
        {/* Call waiter */}
        <button onClick={callWaiter}
          className="flex items-center gap-2 px-5 py-3 text-white rounded-full shadow-xl font-semibold text-sm hover:scale-105 active:scale-95 transition-transform"
          style={{ backgroundColor: restaurant.themeColor, boxShadow: `0 8px 24px ${restaurant.themeColor}50` }}>
          <Bell className="w-4 h-4" />
          {T.callWaiter}
        </button>
      </div>

      {/* ── Footer ── */}
      <footer className={`text-center py-6 border-t ${footerBg} transition-colors duration-300`}>
        <p className={`text-[11px] ${textMuted}`}>
          {T.poweredBy}{" "}
          <a href="https://menu.comwarm.shop" className="font-semibold hover:underline transition-opacity hover:opacity-80"
            style={{ color: restaurant.themeColor }}>
            Menuti
          </a>
        </p>
        <p className={`text-[10px] ${textMuted} mt-1 opacity-60`}>
          {T.madeWith}
        </p>
      </footer>
    </div>
  )
}
