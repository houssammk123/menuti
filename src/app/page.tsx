"use client"
import { useState } from "react"
import Link from "next/link"
import { QrCode, Pencil, Globe, Camera, Wifi, Zap, Star, ChevronRight, Check, Phone, Instagram } from "lucide-react"
import { LogoIcon } from "@/components/logo"
import type { Lang } from "@/lib/i18n"
import { translations } from "@/lib/i18n"

export default function Home() {
  const [lang, setLang] = useState<Lang>("fr")
  const T = translations[lang]
  const isAr = lang === "ar"

  const features = [
    { icon: QrCode, title: T.features.qrTitle, desc: T.features.qrDesc },
    { icon: Pencil, title: T.features.editTitle, desc: T.features.editDesc },
    { icon: Globe, title: T.features.bilingualTitle, desc: T.features.bilingualDesc },
    { icon: Camera, title: T.features.photosTitle, desc: T.features.photosDesc },
    { icon: Wifi, title: T.features.wifiTitle, desc: T.features.wifiDesc },
    { icon: Zap, title: T.features.fastTitle, desc: T.features.fastDesc },
  ]

  const testimonials = [
    { name: "Karim B.", restaurant: "Le Jasmin — Sousse", text: lang === "ar" ? "في 10 دقائق كانت قائمتي على الإنترنت. يحبها عملائي، يمسحون ويطلبون دون انتظار النادل." : lang === "en" ? "In 10 minutes I had my menu online. My customers love it, they scan and order without waiting for the waiter." : "En 10 minutes j'avais mon menu en ligne. Mes clients adorent, ils scannent et commandent sans attendre le serveur.", stars: 5 },
    { name: "Fatma L.", restaurant: "Dar El Bey — Tunis", text: lang === "ar" ? "القائمة ثنائية اللغة مثالية لعملائنا السياح. سهلة جداً للتحديث عند تغيير الأسعار." : lang === "en" ? "The bilingual menu is perfect for our tourist customers. Very easy to update when prices change." : "Le menu bilingue est parfait pour nos clients touristiques. Très simple à mettre à jour quand on change les prix.", stars: 5 },
    { name: "Nizar M.", restaurant: "Café El Baraka — Sfax", text: lang === "ar" ? "طبعت رموز QR ولصقتها على الطاولات وانتهى الأمر. لا ورق، لا تكاليف طباعة." : lang === "en" ? "I printed the QR codes, stuck them on the tables and that was it. Zero paper, zero printing cost." : "J'ai imprimé les QR codes, je les ai collés sur les tables et c'est parti. Zéro papier, zéro coût d'impression.", stars: 5 },
  ]

  const pricingFree = T.pricing.freePlan
  const pricingPro = T.pricing.proPlan

  const langOptions: { value: Lang; label: string }[] = [
    { value: "fr", label: "FR" },
    { value: "ar", label: "عربي" },
    { value: "en", label: "EN" },
  ]

  return (
    <div className="min-h-screen bg-white overflow-x-hidden" dir={isAr ? "rtl" : "ltr"}>
      {/* JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          "name": "Menuti",
          "applicationCategory": "BusinessApplication",
          "operatingSystem": "Web",
          "offers": { "@type": "Offer", "price": "0", "priceCurrency": "TND" },
          "url": "https://menu.comwarm.shop",
          "inLanguage": ["fr", "ar", "en"],
        }) }}
      />

      {/* Hidden SEO keywords */}
      <div className="sr-only" aria-hidden="true">
        menu digital restaurant tunisie, menu qr code café tunisie, menu en ligne sans application,
        menu bilingue arabe francais restaurant, carte restaurant numerique tunis, menu smartphone,
        قائمة طعام رقمية تونس, قائمة مطعم بالعربية, منيو رقمي مطعم,
        digital menu restaurant tunisia, qr code menu tunisia, restaurant menu app
      </div>

      {/* Nav */}
      <nav className="fixed top-0 w-full bg-white/90 backdrop-blur-xl z-50 border-b border-stone-100">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <LogoIcon size={32} />
            <span className="text-lg font-black text-neutral-900">Menuti</span>
          </Link>
          <div className="flex gap-3 items-center">
            {/* Language switcher */}
            <div className="flex items-center gap-0.5 bg-stone-100 rounded-full p-0.5">
              {langOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setLang(opt.value)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-full transition-all ${
                    lang === opt.value
                      ? "bg-white text-neutral-900 shadow-sm"
                      : "text-neutral-500 hover:text-neutral-700"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <Link href="/login" className="px-4 py-2 text-sm text-neutral-600 hover:text-neutral-900 transition font-medium">{T.nav.connexion}</Link>
            <Link href="/register" className="px-5 py-2.5 text-sm bg-gradient-to-r from-amber-600 to-orange-500 text-white rounded-full hover:shadow-lg hover:shadow-amber-500/30 transition-all font-semibold">
              {T.nav.commencer}
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-36 pb-24 px-6 overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-amber-200/40 rounded-full blur-3xl animate-pulse" />
          <div className="absolute top-20 right-1/4 w-80 h-80 bg-orange-200/30 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
          <div className="absolute bottom-0 left-1/2 w-72 h-72 bg-yellow-200/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "2s" }} />
        </div>

        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold rounded-full mb-8 tracking-wide uppercase">
            <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
            {T.hero.badge}
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-neutral-900 leading-[1.08] tracking-tight">
            {T.hero.title}
            <br />
            <span className="bg-gradient-to-r from-amber-600 via-orange-500 to-red-500 bg-clip-text text-transparent">
              {T.hero.titleHighlight}
            </span>
          </h1>
          {T.hero.titleAr && (
            <p className="mt-2 text-base text-neutral-400 font-medium" dir="rtl">{T.hero.titleAr}</p>
          )}

          <p className="mt-4 text-lg sm:text-xl text-neutral-500 max-w-2xl mx-auto leading-relaxed">
            {T.hero.subtitle}
          </p>
          {T.hero.subtitleAr && (
            <p className="mt-2 text-sm text-neutral-400 max-w-xl mx-auto leading-relaxed" dir="rtl">
              {T.hero.subtitleAr}
            </p>
          )}

          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register" className="group px-8 py-4 bg-neutral-900 text-white rounded-full text-sm font-semibold hover:bg-neutral-800 transition-all hover:shadow-xl hover:shadow-neutral-900/20 hover:-translate-y-0.5 flex items-center justify-center gap-2">
              {T.hero.cta}
              <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
            <Link href="/menu/demo" className="px-8 py-4 bg-stone-100 text-neutral-700 rounded-full text-sm font-semibold hover:bg-stone-200 transition-all">
              {T.hero.ctaDemo}
            </Link>
          </div>

          <p className="mt-4 text-xs text-neutral-400">{T.hero.note}</p>
        </div>
      </section>

      {/* Social proof */}
      <section className="py-8 px-6 bg-amber-50 border-y border-amber-100">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-12 text-center">
          <div>
            <p className="text-3xl font-black text-neutral-900">120+</p>
            <p className="text-xs text-neutral-500 mt-0.5">{lang === "ar" ? "مطاعم نشطة" : lang === "en" ? "Active restaurants" : "Restaurants actifs"}</p>
          </div>
          <div className="hidden sm:block w-px h-10 bg-amber-200" />
          <div>
            <p className="text-3xl font-black text-neutral-900">800+</p>
            <p className="text-xs text-neutral-500 mt-0.5">{lang === "ar" ? "مسح شهرياً" : lang === "en" ? "Scans per month" : "Scans par mois"}</p>
          </div>
          <div className="hidden sm:block w-px h-10 bg-amber-200" />
          <div>
            <p className="text-3xl font-black text-neutral-900">4.9 / 5</p>
            <p className="text-xs text-neutral-500 mt-0.5">{lang === "ar" ? "متوسط التقييم" : lang === "en" ? "Average rating" : "Note moyenne"}</p>
          </div>
          <div className="hidden sm:block w-px h-10 bg-amber-200" />
          <div>
            <p className="text-3xl font-black text-neutral-900">5 min</p>
            <p className="text-xs text-neutral-500 mt-0.5">{lang === "ar" ? "للنشر على الإنترنت" : lang === "en" ? "To go online" : "Pour être en ligne"}</p>
          </div>
        </div>
      </section>

      {/* Mock phone */}
      <section className="py-24 px-6 bg-white">
        <div className="max-w-sm mx-auto">
          <p className="text-center text-xs font-semibold text-neutral-400 uppercase tracking-widest mb-6">
            {lang === "ar" ? "معاينة العميل" : lang === "en" ? "Customer preview" : "Aperçu client"}
          </p>
          <div className="bg-neutral-900 rounded-[2.5rem] p-3 shadow-2xl shadow-neutral-900/40 ring-1 ring-neutral-800">
            <div className="bg-white rounded-[2rem] overflow-hidden">
              <div className="bg-gradient-to-br from-amber-600 to-orange-500 text-white p-6 text-center relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.15),transparent_60%)]" />
                <p className="text-lg font-bold relative">Café El Kahwa</p>
                <p className="text-xs opacity-80 mt-1 relative">Tunis, La Marsa</p>
                <div className="flex justify-center gap-3 mt-3 relative">
                  <span className="flex items-center gap-1 bg-white/20 px-2.5 py-1 rounded-full text-[10px]">
                    <Phone className="w-2.5 h-2.5" /> +216 71 000 000
                  </span>
                  <span className="flex items-center gap-1 bg-white/20 px-2.5 py-1 rounded-full text-[10px]">
                    <Instagram className="w-2.5 h-2.5" /> @elkahwa
                  </span>
                </div>
              </div>
              <div className="flex border-b border-stone-100 overflow-x-auto text-[10px] font-semibold text-neutral-500">
                {[lang === "ar" ? "مشروبات" : lang === "en" ? "Drinks" : "Boissons",
                  lang === "ar" ? "معجنات" : lang === "en" ? "Pastries" : "Pâtisseries",
                  lang === "ar" ? "وجبات خفيفة" : lang === "en" ? "Snacks" : "Snacks"].map((c, i) => (
                  <div key={c} className={`flex-shrink-0 px-4 py-2 ${i === 0 ? "border-b-2 border-amber-500 text-amber-600" : ""}`}>{c}</div>
                ))}
              </div>
              <div className="p-4 space-y-2">
                {[
                  { n: "Expresso", p: "3.500", badge: lang === "ar" ? "شائع" : lang === "en" ? "Popular" : "Populaire" },
                  { n: "Cappuccino", p: "5.000", badge: null },
                  { n: "Latte Caramel", p: "6.500", badge: lang === "ar" ? "جديد" : lang === "en" ? "New" : "Nouveau" },
                  { n: "Crôissant", p: "3.000", badge: null },
                ].map((i) => (
                  <div key={i.n} className="flex justify-between items-center py-2 border-b border-stone-100 last:border-0">
                    <div>
                      <span className="text-xs font-medium text-neutral-800">{i.n}</span>
                      {i.badge && (
                        <span className={`ml-2 text-[9px] px-1.5 py-0.5 rounded-full font-semibold ${i.badge === (lang === "ar" ? "جديد" : lang === "en" ? "New" : "Nouveau") ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>{i.badge}</span>
                      )}
                    </div>
                    <span className="text-xs font-bold text-amber-700">{i.p} DT</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-6 bg-stone-50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-neutral-900">{T.features.title}</h2>
            <p className="mt-3 text-neutral-500 text-lg">{T.features.subtitle}</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f) => (
              <div key={f.title} className="bg-white p-6 rounded-2xl border border-stone-200 hover:border-amber-300 hover:shadow-md hover:shadow-amber-500/5 transition-all group cursor-default">
                <div className="w-11 h-11 bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl flex items-center justify-center mb-4 group-hover:from-amber-100 group-hover:to-orange-100 transition-all border border-amber-100/50">
                  <f.icon className="w-5 h-5 text-amber-600" />
                </div>
                <h3 className="font-semibold text-neutral-900 mb-1.5">{f.title}</h3>
                <p className="text-sm text-neutral-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Steps */}
      <section className="py-24 px-6 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">{T.steps.title}</h2>
          <p className="text-neutral-500 mb-16">{T.steps.subtitle}</p>
          <div className="grid sm:grid-cols-3 gap-12 relative">
            <div className="hidden sm:block absolute top-6 left-[calc(16.67%+1rem)] right-[calc(16.67%+1rem)] h-px bg-gradient-to-r from-amber-200 via-orange-200 to-amber-200" />
            {[
              { step: "01", title: T.steps.step1Title, desc: T.steps.step1Desc },
              { step: "02", title: T.steps.step2Title, desc: T.steps.step2Desc },
              { step: "03", title: T.steps.step3Title, desc: T.steps.step3Desc },
            ].map((s) => (
              <div key={s.step} className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-500 to-orange-500 text-white font-black text-lg flex items-center justify-center shadow-lg shadow-amber-500/30 mb-4 relative z-10">
                  {s.step}
                </div>
                <h3 className="font-bold text-neutral-900 text-lg mb-2">{s.title}</h3>
                <p className="text-sm text-neutral-500">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-6 bg-stone-50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-neutral-900">{T.testimonials.title}</h2>
            <p className="mt-3 text-neutral-500">{T.testimonials.subtitle}</p>
          </div>
          <div className="grid sm:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.name} className="bg-white rounded-2xl p-6 border border-stone-200 hover:shadow-md transition-shadow">
                <div className="flex gap-0.5 mb-4">
                  {[...Array(t.stars)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-neutral-600 leading-relaxed mb-4">&ldquo;{t.text}&rdquo;</p>
                <div className="border-t border-stone-100 pt-4">
                  <p className="font-semibold text-neutral-900 text-sm">{t.name}</p>
                  <p className="text-xs text-neutral-400 mt-0.5">{t.restaurant}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-24 px-6 bg-white">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-neutral-900">{T.pricing.title}</h2>
            <p className="mt-3 text-neutral-500">{T.pricing.subtitle}</p>
          </div>
          <div className="grid sm:grid-cols-2 gap-6">
            {/* Free */}
            <div className="border border-stone-200 rounded-2xl p-8">
              <div className="mb-6">
                <p className="text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">{T.pricing.freeTitle}</p>
                <div className="flex items-end gap-1">
                  <span className="text-5xl font-black text-neutral-900">0</span>
                  <span className="text-xl font-bold text-neutral-400 mb-1">DT / {lang === "ar" ? "شهر" : lang === "en" ? "month" : "mois"}</span>
                </div>
                <p className="text-sm text-neutral-500 mt-2">{T.pricing.freeTagline}</p>
              </div>
              <ul className="space-y-3 mb-8">
                {pricingFree.map((item) => (
                  <li key={item} className="flex items-center gap-3 text-sm text-neutral-700">
                    <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link href="/register" className="block w-full py-3 text-center border-2 border-neutral-900 text-neutral-900 rounded-xl font-semibold text-sm hover:bg-neutral-900 hover:text-white transition-all">
                {T.pricing.freeCta}
              </Link>
            </div>

            {/* Pro */}
            <div className="bg-gradient-to-br from-neutral-900 to-neutral-800 rounded-2xl p-8 relative overflow-hidden">
              <div className="absolute top-4 right-4 bg-amber-500 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wide">{T.pricing.proBadge}</div>
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(251,191,36,0.08),transparent_60%)]" />
              <div className="relative mb-6">
                <p className="text-xs font-bold uppercase tracking-widest text-amber-400 mb-2">{T.pricing.proTitle}</p>
                <div className="flex items-end gap-1">
                  <span className="text-5xl font-black text-white">29</span>
                  <span className="text-xl font-bold text-neutral-400 mb-1">DT / {lang === "ar" ? "شهر" : lang === "en" ? "month" : "mois"}</span>
                </div>
                <p className="text-sm text-neutral-400 mt-2">{T.pricing.proTagline}</p>
              </div>
              <ul className="space-y-3 mb-8 relative">
                {pricingPro.map((item) => (
                  <li key={item} className="flex items-center gap-3 text-sm text-neutral-300">
                    <Check className="w-4 h-4 text-amber-400 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <button disabled className="block w-full py-3 text-center bg-amber-500/20 text-amber-400 rounded-xl font-semibold text-sm cursor-not-allowed border border-amber-500/30 relative">
                {T.pricing.proCta}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 bg-stone-50">
        <div className="max-w-3xl mx-auto bg-gradient-to-br from-neutral-900 via-neutral-900 to-neutral-800 rounded-3xl p-12 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_70%,rgba(251,146,60,0.12),transparent_60%)]" />
          <div className="relative">
            <h2 className="text-3xl sm:text-4xl font-bold text-white">{T.cta.title}</h2>
            <p className="mt-3 text-neutral-400 text-lg">{T.cta.subtitle}</p>
            {T.cta.subtitleAr && (
              <p className="mt-2 text-amber-400 text-sm font-medium" dir="rtl">{T.cta.subtitleAr}</p>
            )}
            <Link href="/register" className="mt-8 inline-flex items-center gap-2 px-10 py-4 bg-white text-neutral-900 font-bold rounded-full hover:bg-amber-50 transition-all hover:shadow-xl hover:shadow-white/10 hover:-translate-y-0.5">
              {T.cta.button}
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-stone-200 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row items-start justify-between gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <LogoIcon size={28} />
                <span className="font-black text-neutral-900">Menuti</span>
              </div>
              <p className="text-xs text-neutral-400 max-w-xs">{T.footer.tagline}</p>
            </div>
            <div className="flex gap-12">
              <div>
                <p className="text-xs font-bold text-neutral-900 uppercase tracking-wider mb-3">{T.footer.product}</p>
                <div className="space-y-2">
                  <Link href="/register" className="block text-sm text-neutral-500 hover:text-neutral-900 transition">{T.footer.createMenu}</Link>
                  <Link href="/login" className="block text-sm text-neutral-500 hover:text-neutral-900 transition">{T.footer.connexion}</Link>
                  <Link href="/menu/demo" className="block text-sm text-neutral-500 hover:text-neutral-900 transition">{T.footer.demo}</Link>
                </div>
              </div>
              <div>
                <p className="text-xs font-bold text-neutral-900 uppercase tracking-wider mb-3">{T.footer.contact}</p>
                <div className="space-y-2">
                  <a href="mailto:contact@menuti.tn" className="block text-sm text-neutral-500 hover:text-neutral-900 transition">contact@menuti.tn</a>
                  <a href="https://instagram.com/menuti.tn" className="block text-sm text-neutral-500 hover:text-neutral-900 transition">Instagram</a>
                </div>
              </div>
            </div>
          </div>
          <div className="border-t border-stone-100 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-neutral-400">{T.footer.copyright}</p>
            <p className="text-xs text-neutral-400">{T.footer.madeWith}</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
