import { PrismaClient } from "@prisma/client"
import { decrypt } from "@/server/utils/encryption"
import ldap from "ldapjs"

const prisma = new PrismaClient()

export async function GET() {
  try {
    const settings = await prisma.setting.findMany({
      where: {
        key: {
          in: [
            "LDAP_HOST",
            "LDAP_DOMAIN",
            "LDAP_USERNAME",
            "LDAP_PASSWORD"
          ]
        }
      }
    })

    const obj = Object.fromEntries(
      settings.map(s => [s.key, s.value])
    )

    const password = decrypt(obj.LDAP_PASSWORD)

    const client = ldap.createClient({
      url: `ldap://${obj.LDAP_HOST}`
    })

    await new Promise((resolve, reject) => {
      client.bind(
        `${obj.LDAP_USERNAME}@${obj.LDAP_DOMAIN}`,
        password,
        (err: any) => {
          if (err) reject(err)
          else resolve(true)
        }
      )
    })

    return Response.json({ success: true })
  } catch (err) {
    return Response.json({
      success: false,
      error: String(err)
    })
  }
}