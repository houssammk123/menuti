import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import crypto from "crypto"

export async function POST(req: Request) {
  try {
    const { email } = await req.json()
    if (!email) return NextResponse.json({ error: "Email requis" }, { status: 400 })

    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) {
      // Don't reveal whether user exists
      return NextResponse.json({ message: "Si cet email existe, un lien a été généré.", token: null })
    }

    const token = crypto.randomBytes(32).toString("hex")
    const expiry = new Date(Date.now() + 1000 * 60 * 60) // 1 hour

    await prisma.user.update({
      where: { email },
      data: { resetToken: token, resetExpiry: expiry },
    })

    const resetLink = `/reset-password/${token}`

    return NextResponse.json({
      message: "Lien de réinitialisation généré.",
      token,
      resetLink,
    })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
