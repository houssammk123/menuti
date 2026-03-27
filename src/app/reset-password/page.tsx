"use client"
import { useState } from "react"
import Link from "next/link"
import { Mail, ChevronRight, ArrowLeft, Copy, Check } from "lucide-react"
import { LogoIcon } from "@/components/logo"

export default function ResetPasswordRequest() {
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{ token?: string; resetLink?: string; message?: string } | null>(null)
  const [error, setError] = useState("")
  const [copied, setCopied] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
      const res = await fetch("/api/auth/reset-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setResult(data)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const copyLink = () => {
    if (result?.resetLink) {
      navigator.clipboard.writeText(window.location.origin + result.resetLink)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-stone-50 to-amber-50/30">
      <div className="w-full max-w-sm">
        <div className="bg-white rounded-3xl shadow-xl shadow-neutral-900/5 border border-stone-100 p-8">
          <div className="text-center mb-8">
            <Link href="/" className="inline-flex items-center gap-2 mb-6">
              <LogoIcon size={40} />
              <span className="text-xl font-black text-neutral-900">Menuti</span>
            </Link>
            <h1 className="text-2xl font-bold text-neutral-900">Mot de passe oublié</h1>
            <p className="text-sm text-neutral-500 mt-1.5">نسيت كلمة المرور</p>
          </div>

          {!result ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="bg-red-50 text-red-700 text-sm p-3.5 rounded-xl border border-red-200">
                  ⚠️ {error}
                </div>
              )}
              <div>
                <label className="text-sm font-semibold text-neutral-700 block mb-1.5">
                  Email / البريد الإلكتروني
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input type="email" required value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-11 pl-10 pr-4 rounded-xl border border-stone-200 bg-stone-50 text-sm focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition"
                    placeholder="ahmed@email.com" />
                </div>
              </div>
              <button type="submit" disabled={loading}
                className="w-full h-12 bg-neutral-900 text-white rounded-xl font-semibold hover:bg-neutral-800 transition disabled:opacity-50 flex items-center justify-center gap-2">
                {loading ? (
                  <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Génération...</>
                ) : (
                  <>Générer le lien <ChevronRight className="w-4 h-4" /></>
                )}
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-center">
                <p className="text-sm font-semibold text-emerald-800 mb-1">Lien généré avec succès !</p>
                <p className="text-xs text-emerald-600">رابط إعادة التعيين جاهز</p>
              </div>
              {result.resetLink && (
                <div className="bg-stone-50 border border-stone-200 rounded-xl p-4">
                  <p className="text-xs font-semibold text-neutral-600 mb-2">Lien de réinitialisation :</p>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 text-xs text-amber-700 font-mono break-all bg-amber-50 px-2 py-1.5 rounded-lg border border-amber-200">
                      {window.location.origin}{result.resetLink}
                    </code>
                    <button onClick={copyLink}
                      className={`flex-shrink-0 p-2 rounded-lg transition ${copied ? "bg-emerald-500 text-white" : "bg-stone-200 text-neutral-600 hover:bg-stone-300"}`}>
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <p className="text-[10px] text-neutral-400 mt-2">Ce lien expire dans 1 heure • ينتهي الرابط خلال ساعة</p>
                </div>
              )}
              <Link href={result.resetLink || "#"}
                className="block w-full py-3 text-center bg-amber-600 text-white rounded-xl font-semibold text-sm hover:bg-amber-700 transition">
                Utiliser ce lien maintenant
              </Link>
            </div>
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
