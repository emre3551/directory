import { cookies } from "next/headers"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export async function POST() {
  const cookieStore = await cookies()

  const token = cookieStore.get("session")?.value

  if (token) {
    await prisma.session.delete({
      where: { id: token }
    }).catch(() => {})
  }

  cookieStore.delete("session")
  cookieStore.delete("displayName")

  return Response.json({ success: true })
}