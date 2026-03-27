"use client"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Mail, Lock, Eye, EyeOff, ChevronRight } from "lucide-react"
import { LogoIcon } from "@/components/logo"
import type { Lang } from "@/lib/i18n"
import { translations } from "@/lib/i18n"

export default function Login() {
  const router = useRouter()
  const [lang, setLang] = useState<Lang>("fr")
  const [form, setForm] = useState({ email: "", password: "" })
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const T = translations[lang].auth
  const isAr = lang === "ar"

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      router.push("/dashboard")
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const langOptions: { value: Lang; label: string }[] = [
    { value: "fr", label: "FR" },
    { value: "ar", label: "عربي" },
    { value: "en", label: "EN" },
  ]

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-stone-50 to-amber-50/30" dir={isAr ? "rtl" : "ltr"}>
      <div className="w-full max-w-sm">
        {/* Language switcher */}
        <div className="flex justify-center mb-4">
          <div className="flex items-center gap-0.5 bg-stone-100 rounded-full p-0.5">
            {langOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setLang(opt.value)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-full transition-all ${
                  lang === opt.value
                    ? "bg-white text-neutral-900 shadow-sm"
                    : "text-neutral-500 hover:text-neutral-700"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-xl shadow-neutral-900/5 border border-stone-100 p-8">
          <div className="text-center mb-8">
            <Link href="/" className="inline-flex items-center gap-2 mb-6 group">
              <LogoIcon size={40} />
              <span className="text-xl font-black text-neutral-900">Menuti</span>
            </Link>
            <h1 className="text-2xl font-bold text-neutral-900">{T.loginTitle}</h1>
            <p className="text-sm text-neutral-500 mt-1">{T.loginSubtitle}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 text-red-700 text-sm p-3.5 rounded-xl border border-red-200 flex items-start gap-2">
                <span className="text-red-500 mt-0.5">⚠️</span>
                {error}
              </div>
            )}

            <div>
              <label className="text-sm font-semibold text-neutral-700 block mb-1.5">
                {T.email}
              </label>
              <div className="relative">
                <Mail className={`absolute ${isAr ? "right-3.5" : "left-3.5"} top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400`} />
                <input type="email" required value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className={`w-full h-11 ${isAr ? "pr-10 pl-4" : "pl-10 pr-4"} rounded-xl border border-stone-200 bg-stone-50 text-sm focus:ring-2 focus:ring-amber-500 focus:border-transparent focus:bg-white outline-none transition`}
                  placeholder="ahmed@email.com" />
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold text-neutral-700 block mb-1.5">
                {T.password}
              </label>
              <div className="relative">
                <Lock className={`absolute ${isAr ? "right-3.5" : "left-3.5"} top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400`} />
                <input type={showPassword ? "text" : "password"} required value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className={`w-full h-11 ${isAr ? "pr-10 pl-10" : "pl-10 pr-10"} rounded-xl border border-stone-200 bg-stone-50 text-sm focus:ring-2 focus:ring-amber-500 focus:border-transparent focus:bg-white outline-none transition`} />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className={`absolute ${isAr ? "left-3.5" : "right-3.5"} top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 transition`}>
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full h-12 bg-neutral-900 text-white rounded-xl font-semibold hover:bg-neutral-800 transition-all disabled:opacity-50 flex items-center justify-center gap-2 mt-2 hover:shadow-lg hover:shadow-neutral-900/20 hover:-translate-y-0.5">
              {loading ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> {T.loginLoading}</>
              ) : (
                <>{T.loginButton} <ChevronRight className="w-4 h-4" /></>
              )}
            </button>

            <div className="text-center space-y-1 pt-1">
              <p className="text-sm text-neutral-500">
                {T.noAccount}{" "}
                <Link href="/register" className="text-amber-700 font-semibold hover:text-amber-800 hover:underline transition">
                  {T.signUpFree}
                </Link>
              </p>
              <p className="text-sm">
                <Link href="/reset-password" className="text-neutral-400 hover:text-amber-700 hover:underline transition text-xs">
                  {T.forgotPassword}
                </Link>
              </p>
            </div>
          </form>
        </div>

        <div className="text-center mt-6">
          <p className="text-xs text-neutral-400">{T.noCard}</p>
        </div>
      </div>
    </div>
  )
}
