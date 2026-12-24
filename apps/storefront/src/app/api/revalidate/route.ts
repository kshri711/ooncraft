import { revalidateTag } from "next/cache"
import { NextRequest, NextResponse } from "next/server"

const REVALIDATION_SECRET = process.env.REVALIDATION_SECRET

export async function POST(req: NextRequest) {
  // Verify the secret to prevent unauthorized cache busting
  const secret = req.headers.get("x-revalidation-secret")
  if (REVALIDATION_SECRET && secret !== REVALIDATION_SECRET) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
  }

  let tags: string[] = ["products", "collections", "categories"]

  try {
    const body = await req.json()
    if (Array.isArray(body.tags) && body.tags.length > 0) {
      tags = body.tags
    }
  } catch {
    // use default tags if body is empty or invalid
  }

  for (const tag of tags) {
    revalidateTag(tag)
  }

  return NextResponse.json({ revalidated: true, tags })
}
