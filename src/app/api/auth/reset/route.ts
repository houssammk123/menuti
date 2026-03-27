import { NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { prisma } from "@/lib/prisma"

export async function POST(req: Request) {
  try {
    const { token, password } = await req.json()
    if (!token || !password) return NextResponse.json({ error: "Token et mot de passe requis" }, { status: 400 })
    if (password.length < 6) return NextResponse.json({ error: "Mot de passe trop court (min 6 caractères)" }, { status: 400 })

    const user = await prisma.user.findFirst({
      where: {
        resetToken: token,
        resetExpiry: { gt: new Date() },
      },
    })

    if (!user) {
      return NextResponse.json({ error: "Lien invalide ou expiré" }, { status: 400 })
    }

    const hash = await bcrypt.hash(password, 10)
    await prisma.user.update({
      where: { id: user.id },
      data: { password: hash, resetToken: null, resetExpiry: null },
    })

    return NextResponse.json({ message: "Mot de passe réinitialisé avec succès." })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
