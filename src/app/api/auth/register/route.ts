import { NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { prisma } from "@/lib/prisma"
import { signToken } from "@/lib/auth"
import { checkRateLimit, getClientIP } from "@/lib/rateLimit"

export async function POST(req: Request) {
  try {
    const ip = getClientIP(req)
    const rl = checkRateLimit(ip)
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Trop de tentatives. Réessayez dans ${rl.resetIn} secondes. / محاولات كثيرة، انتظر ${rl.resetIn} ثانية.` },
        { status: 429 }
      )
    }

    const { email, password, name, phone, restaurantName, restaurantNameAr } = await req.json()

    if (!email || !password || !name || !restaurantName) {
      return NextResponse.json({ error: "Champs obligatoires manquants" }, { status: 400 })
    }

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json({ error: "Cet email est déjà utilisé" }, { status: 400 })
    }

    const hash = await bcrypt.hash(password, 10)
    const slug = restaurantName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") + "-" + Date.now().toString(36).slice(-4)

    const user = await prisma.user.create({
      data: {
        email,
        password: hash,
        name,
        phone,
        restaurants: {
          create: {
            name: restaurantName,
            nameAr: restaurantNameAr || null,
            slug,
          },
        },
      },
      include: { restaurants: true },
    })

    const token = signToken(user.id)

    const response = NextResponse.json({
      user: { id: user.id, name: user.name, email: user.email },
      restaurant: user.restaurants[0],
    })
    response.cookies.set("menuti_token", token, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30,
      path: "/",
    })

    return response
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
