"use client"
import { createContext, useContext, useState, ReactNode } from "react"
import type { Lang } from "@/lib/i18n"

type LangContextType = {
  lang: Lang
  setLang: (l: Lang) => void
}

const LangContext = createContext<LangContextType>({ lang: "fr", setLang: () => {} })

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("fr")
  return (
    <LangContext.Provider value={{ lang, setLang }}>
      {children}
    </LangContext.Provider>
  )
}

export function useLang() {
  return useContext(LangContext)
}

export function LangSwitcher({ className }: { className?: string }) {
  const { lang, setLang } = useLang()
  const options: { value: Lang; label: string }[] = [
    { value: "fr", label: "FR" },
    { value: "ar", label: "عربي" },
    { value: "en", label: "EN" },
  ]
  return (
    <div className={`flex items-center gap-1 ${className || ""}`}>
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => setLang(opt.value)}
          className={`px-2.5 py-1 text-xs font-semibold rounded-full transition-all ${
            lang === opt.value
              ? "bg-amber-600 text-white shadow-sm"
              : "text-neutral-500 hover:text-neutral-800 hover:bg-stone-100"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}
