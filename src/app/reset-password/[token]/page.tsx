"use client"
import { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Lock, Eye, EyeOff, ChevronRight, ArrowLeft } from "lucide-react"
import { LogoIcon } from "@/components/logo"

export default function ResetPasswordConfirm() {
  const params = useParams()
  const router = useRouter()
  const token = params.token as string
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
      const res = await fetch("/api/auth/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setSuccess(true)
      setTimeout(() => router.push("/login"), 3000)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const strength = password.length === 0 ? 0 : password.length < 6 ? 1 : password.length < 10 ? 2 : 3
  const strengthColor = ["", "bg-red-400", "bg-amber-400", "bg-emerald-500"][strength]

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-stone-50 to-amber-50/30">
      <div className="w-full max-w-sm">
        <div className="bg-white rounded-3xl shadow-xl shadow-neutral-900/5 border border-stone-100 p-8">
          <div className="text-center mb-8">
            <Link href="/" className="inline-flex items-center gap-2 mb-6">
              <LogoIcon size={40} />
              <span className="text-xl font-black text-neutral-900">Menuti</span>
            </Link>
            <h1 className="text-2xl font-bold text-neutral-900">Nouveau mot de passe</h1>
            <p className="text-sm text-neutral-500 mt-1.5">كلمة مرور جديدة</p>
          </div>

          {success ? (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
                <span className="text-2xl">✓</span>
              </div>
              <p className="font-semibold text-neutral-900">Mot de passe réinitialisé !</p>
              <p className="text-sm text-emerald-700">تم تغيير كلمة المرور بنجاح</p>
              <p className="text-xs text-neutral-400">Redirection vers la connexion...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="bg-red-50 text-red-700 text-sm p-3.5 rounded-xl border border-red-200">
                  ⚠️ {error}
                </div>
              )}
              <div>
                <label className="text-sm font-semibold text-neutral-700 block mb-1.5">
                  Nouveau mot de passe / كلمة مرور جديدة
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input type={showPassword ? "text" : "password"} required minLength={6}
                    value={password} onChange={(e) => setPassword(e.target.value)}
                    className="w-full h-11 pl-10 pr-10 rounded-xl border border-stone-200 bg-stone-50 text-sm focus:ring-2 focus:ring-amber-500 outline-none transition"
                    placeholder="6 caractères minimum" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600">
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {password.length > 0 && (
                  <div className="mt-2">
                    <div className="flex gap-1 mb-1">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className={`h-1 flex-1 rounded-full transition-all ${i <= strength ? strengthColor : "bg-stone-200"}`} />
                      ))}
                    </div>
                    <p className={`text-xs font-medium ${["", "text-red-500", "text-amber-600", "text-emerald-600"][strength]}`}>
                      {["", "Trop court", "Correct", "Fort"][strength]}
                    </p>
                  </div>
                )}
              </div>
              <button type="submit" disabled={loading}
                className="w-full h-12 bg-neutral-900 text-white rounded-xl font-semibold hover:bg-neutral-800 transition disabled:opacity-50 flex items-center justify-center gap-2">
                {loading ? (
                  <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Mise à jour...</>
                ) : (
                  <>Réinitialiser <ChevronRight className="w-4 h-4" /></>
                )}
              </button>
            </form>
          )}

          <div className="mt-6 text-center">
            <Link href="/login" className="inline-flex items-center gap-1.5 text-sm text-neutral-500 hover:text-neutral-700 transition">
              <ArrowLeft className="w-4 h-4" /> Retour à la connexion
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
