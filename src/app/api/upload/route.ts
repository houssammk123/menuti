import { NextResponse } from "next/server"
import { writeFile } from "fs/promises"
import { join } from "path"
import { getSession } from "@/lib/auth"

export async function POST(req: Request) {
  try {
    const session = await getSession()
    if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

    const formData = await req.formData()
    const file = formData.get("file") as File | null
    if (!file) return NextResponse.json({ error: "Fichier manquant" }, { status: 400 })

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const ext = file.name.split(".").pop() || "png"
    const filename = `${session.userId}-${Date.now()}.${ext}`
    const filepath = join(process.cwd(), "public", "uploads", filename)

    await writeFile(filepath, buffer)

    return NextResponse.json({ url: `/api/files/${filename}` })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
