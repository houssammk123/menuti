import { NextResponse } from "next/server"
import QRCode from "qrcode"

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const data = searchParams.get("data") || "https://menu.comwarm.shop"
  const size = parseInt(searchParams.get("size") || "300")
  const color = searchParams.get("color") || "#78350F"
  const bg = searchParams.get("bg") || "#FFFFFF"

  try {
    const png = await QRCode.toBuffer(data, {
      width: size,
      margin: 2,
      color: { dark: color, light: bg },
      errorCorrectionLevel: "H",
    })

    return new NextResponse(new Uint8Array(png), {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=3600",
      },
    })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
