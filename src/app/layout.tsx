import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: { default: "Menuti | Menu Digital pour Restaurants en Tunisie", template: "%s | Menuti" },
  description: "Créez votre menu digital avec QR code. Gratuit pour les restaurants tunisiens. Bilingue FR/AR, prêt en 5 minutes.",
  icons: { icon: "/favicon.svg", apple: "/favicon.svg" },
  metadataBase: new URL("https://menu.comwarm.shop"),
  openGraph: {
    type: "website",
    locale: "fr_TN",
    url: "https://menu.comwarm.shop",
    siteName: "Menuti",
    title: "Menuti — Menu Digital Gratuit pour Restaurants en Tunisie",
    description: "Créez un QR code menu pour votre restaurant en 5 minutes. Gratuit, bilingue FR/AR. Vos clients scannent et voient le menu.",
    images: [{ url: "/api/files/og.png", width: 1200, height: 630, alt: "Menuti - Menu digital pour restaurants" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Menuti — Menu Digital Gratuit pour Restaurants",
    description: "QR code menu pour votre restaurant. Gratuit, bilingue, prêt en 5 min.",
    images: ["/api/files/og.png"],
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="antialiased bg-stone-50 text-neutral-900">{children}</body>
    </html>
  )
}
