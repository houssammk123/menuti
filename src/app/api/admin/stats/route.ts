import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { getHits, getTotalHits } from "@/lib/visitorCounter"

export async function GET() {
  try {
    const session = await getSession()
    if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

    const user = await prisma.user.findUnique({ where: { id: session.userId } })
    if (!user?.isAdmin) return NextResponse.json({ error: "Accès refusé" }, { status: 403 })

    const [totalUsers, totalRestaurants, totalCategories, totalItems, restaurants] = await Promise.all([
      prisma.user.count(),
      prisma.restaurant.count(),
      prisma.category.count(),
      prisma.menuItem.count(),
      prisma.restaurant.findMany({
        include: {
          owner: { select: { email: true, name: true } },
          categories: { include: { items: { select: { id: true } } } },
        },
        orderBy: { createdAt: "desc" },
      }),
    ])

    const hits = getHits()
    const totalHits = getTotalHits()

    const restaurantList = restaurants.map(r => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      ownerEmail: r.owner.email,
      ownerName: r.owner.name,
      itemsCount: r.categories.reduce((s, c) => s + c.items.length, 0),
      categoriesCount: r.categories.length,
      isActive: r.isActive,
      createdAt: r.createdAt,
      hits: hits[r.slug] || 0,
    }))

    return NextResponse.json({
      totalUsers,
      totalRestaurants,
      totalCategories,
      totalItems,
      totalHits,
      restaurants: restaurantList,
    })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
