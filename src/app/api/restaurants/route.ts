import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"

export async function GET() {
  try {
    const session = await getSession()
    if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

    const restaurants = await prisma.restaurant.findMany({
      where: { ownerId: session.userId },
      include: {
        categories: {
          include: { items: true },
          orderBy: { sortOrder: "asc" },
        },
      },
    })

    return NextResponse.json(restaurants)
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

export async function PUT(req: Request) {
  try {
    const session = await getSession()
    if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

    const data = await req.json()
    const { id, ...updates } = data

    const restaurant = await prisma.restaurant.findFirst({
      where: { id, ownerId: session.userId },
    })
    if (!restaurant) return NextResponse.json({ error: "Restaurant non trouvé" }, { status: 404 })

    const updated = await prisma.restaurant.update({
      where: { id },
      data: updates,
    })

    return NextResponse.json(updated)
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
