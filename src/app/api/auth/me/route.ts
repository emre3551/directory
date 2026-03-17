import { cookies } from "next/headers"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export async function GET() {
  const cookieStore = await cookies()

  const token = cookieStore.get("session")?.value

  if (!token) {
    return Response.json({ user: null })
  }

  const session = await prisma.session.findUnique({
    where: { id: token }
  })

  if (!session || session.expiresAt < new Date()) {
    return Response.json({ user: null })
  }

  return Response.json({
    user: {
      username: session.username
    }
  })
}