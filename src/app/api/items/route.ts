import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"

export async function POST(req: Request) {
  try {
    const session = await getSession()
    if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

    const data = await req.json()
    const { categoryId, ...itemData } = data

    const category = await prisma.category.findUnique({
      where: { id: categoryId },
      include: { restaurant: true },
    })
    if (!category || category.restaurant.ownerId !== session.userId) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
    }

    const maxOrder = await prisma.menuItem.aggregate({
      where: { categoryId },
      _max: { sortOrder: true },
    })

    const item = await prisma.menuItem.create({
      data: {
        ...itemData,
        categoryId,
        sortOrder: (maxOrder._max.sortOrder || 0) + 1,
      },
    })

    return NextResponse.json(item)
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

export async function PUT(req: Request) {
  try {
    const session = await getSession()
    if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

    const { id, ...data } = await req.json()

    const item = await prisma.menuItem.findUnique({
      where: { id },
      include: { category: { include: { restaurant: true } } },
    })
    if (!item || item.category.restaurant.ownerId !== session.userId) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
    }

    const updated = await prisma.menuItem.update({ where: { id }, data })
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

    const item = await prisma.menuItem.findUnique({
      where: { id },
      include: { category: { include: { restaurant: true } } },
    })
    if (!item || item.category.restaurant.ownerId !== session.userId) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
    }

    await prisma.menuItem.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
