import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import { Metadata } from "next"
import MenuClient from "./menu-client"
import { recordHit } from "@/lib/visitorCounter"

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { slug } = await props.params
  const r = await prisma.restaurant.findUnique({ where: { slug } })
  if (!r) return { title: "Menu non trouvé" }
  return {
    title: `${r.name} | Menu Digital`,
    description: `Consultez le menu de ${r.name}. ${r.address || ""}`,
  }
}

export default async function MenuPage(props: Props) {
  const { slug } = await props.params

  const restaurant = await prisma.restaurant.findUnique({
    where: { slug, isActive: true },
    include: {
      categories: {
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        include: {
          items: {
            orderBy: { sortOrder: "asc" },
          },
        },
      },
    },
  })

  if (!restaurant) notFound()

  // Record visitor hit (fire and forget)
  recordHit(slug)

  return <MenuClient restaurant={restaurant} />
}
