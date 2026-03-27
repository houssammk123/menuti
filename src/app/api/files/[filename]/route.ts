import { NextResponse } from "next/server"
import { readFile } from "fs/promises"
import { join } from "path"
import { existsSync } from "fs"

const MIME: Record<string, string> = {
  png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg",
  webp: "image/webp", gif: "image/gif", svg: "image/svg+xml",
}

export async function GET(_req: Request, { params }: { params: Promise<{ filename: string }> }) {
  const { filename } = await params
  const filepath = join(process.cwd(), "public", "uploads", filename)

  if (!existsSync(filepath)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  const ext = filename.split(".").pop()?.toLowerCase() || "png"
  const contentType = MIME[ext] || "application/octet-stream"
  const data = await readFile(filepath)

  return new NextResponse(new Uint8Array(data), {
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  })
}
