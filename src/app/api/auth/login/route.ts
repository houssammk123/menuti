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

    const { email, password } = await req.json()

    const user = await prisma.user.findUnique({
      where: { email },
      include: { restaurants: true },
    })

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return NextResponse.json({ error: "Email ou mot de passe incorrect" }, { status: 401 })
    }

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
