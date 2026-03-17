import { PrismaClient } from "@prisma/client"
import { encrypt } from "@/server/utils/encryption"

const prisma = new PrismaClient()

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { host, domain, username, password } = body

    const encryptedPassword = encrypt(password)

    await prisma.setting.upsert({
      where: { key: "LDAP_HOST" },
      update: { value: host },
      create: { key: "LDAP_HOST", value: host }
    })

    await prisma.setting.upsert({
      where: { key: "LDAP_DOMAIN" },
      update: { value: domain },
      create: { key: "LDAP_DOMAIN", value: domain }
    })

    await prisma.setting.upsert({
      where: { key: "LDAP_USERNAME" },
      update: { value: username },
      create: { key: "LDAP_USERNAME", value: username }
    })

    await prisma.setting.upsert({
      where: { key: "LDAP_PASSWORD" },
      update: { value: encryptedPassword },
      create: { key: "LDAP_PASSWORD", value: encryptedPassword }
    })

    return Response.json({ success: true })
  } catch (err) {
    return Response.json({ success: false, error: String(err) })
  }
}