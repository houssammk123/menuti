import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"

export async function POST(req: Request) {
  try {
    const session = await getSession()
    if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

    const { restaurantId, name, nameAr, icon } = await req.json()

    const restaurant = await prisma.restaurant.findFirst({
      where: { id: restaurantId, ownerId: session.userId },
    })
    if (!restaurant) return NextResponse.json({ error: "Non autorisé" }, { status: 403 })

    const maxOrder = await prisma.category.aggregate({
      where: { restaurantId },
      _max: { sortOrder: true },
    })

    const category = await prisma.category.create({
      data: {
        name,
        nameAr: nameAr || null,
        icon: icon || null,
        restaurantId,
        sortOrder: (maxOrder._max.sortOrder || 0) + 1,
      },
    })

    return NextResponse.json(category)
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

export async function PUT(req: Request) {
  try {
    const session = await getSession()
    if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

    const { id, ...data } = await req.json()

    const category = await prisma.category.findUnique({
      where: { id },
      include: { restaurant: true },
    })
    if (!category || category.restaurant.ownerId !== session.userId) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
    }

    const updated = await prisma.category.update({ where: { id }, data })
    return NextResponse.json(updated)
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await getSession()
    if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

    const { id } = await req.json()

    const category = await prisma.category.findUnique({
      where: { id },
      include: { restaurant: true },
    })
    if (!category || category.restaurant.ownerId !== session.userId) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
    }

    await prisma.category.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
