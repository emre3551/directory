import ldap from "ldapjs"
import { cookies } from "next/headers"
import crypto from "crypto"
import { prisma } from "@/lib/prisma"

function domainToBaseDN(domain: string) {
  return domain
    .split(".")
    .map(p => `DC=${p}`)
    .join(",")
}

function getAttr(entry: any, attr: string) {
  if (entry.object && entry.object[attr]) return entry.object[attr]

  if (entry.attributes) {
    const f = entry.attributes.find((a: any) => a.type === attr)
    if (f && f.values.length > 0) return f.values[0]
  }

  return null
}

export async function POST(req: Request) {
  let client: ldap.Client | null = null

  try {
    console.log("LOGIN START")

    const { username, password } = await req.json()

    const settings = await prisma.setting.findMany({
      where: { key: { in: ["LDAP_HOST", "LDAP_DOMAIN"] } }
    })

    const obj = Object.fromEntries(settings.map(s => [s.key, s.value]))

    if (!obj.LDAP_HOST || !obj.LDAP_DOMAIN) {
      throw new Error("LDAP ayarları eksik")
    }

    client = ldap.createClient({
      url: `ldap://${obj.LDAP_HOST}`,
      timeout: 5000,
      connectTimeout: 5000
    })

    // 🔐 LDAP BIND
    await new Promise((resolve, reject) => {
      client!.bind(
        `${username}@${obj.LDAP_DOMAIN}`,
        password,
        (err: any) => {
          if (err) reject(err)
          else resolve(true)
        }
      )
    })

    console.log("LDAP OK")

    const baseDN = domainToBaseDN(obj.LDAP_DOMAIN)

    // 🔍 DISPLAY NAME
    const displayName = await new Promise<string>((resolve) => {
      const timeout = setTimeout(() => resolve(username), 3000)

      const opts = {
        filter: `(sAMAccountName=${username})`,
        scope: "sub",
        attributes: ["displayName", "cn"]
      }

      client!.search(baseDN, opts, (err: any, res: any) => {
        if (err) {
          clearTimeout(timeout)
          return resolve(username)
        }

        let done = false

        res.on("searchEntry", (entry: any) => {
          if (done) return
          done = true

          clearTimeout(timeout)

          const name =
            getAttr(entry, "displayName") ||
            getAttr(entry, "cn") ||
            username

          resolve(name)
        })

        res.on("error", () => {
          if (!done) {
            clearTimeout(timeout)
            resolve(username)
          }
        })

        res.on("end", () => {
          if (!done) {
            clearTimeout(timeout)
            resolve(username)
          }
        })
      })
    })

    console.log("DISPLAY NAME:", displayName)

    // 🔥 SESSION CREATE (TEK SEFER)
    const sessionToken = crypto.randomUUID()
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24)

    const created = await prisma.session.create({
      data: {
        id: sessionToken,
        username,
        expiresAt
      }
    })

    console.log("SESSION CREATED:", created)

    // 🔐 COOKIE
    const cookieStore = await cookies()

    const ONE_DAY = 60 * 60 * 24

    cookieStore.set("session", sessionToken, {
      httpOnly: true,
      secure: true, // DEV için false (çok önemli)
      sameSite: "lax",
      path: "/",
      maxAge: ONE_DAY
    })

    cookieStore.set("displayName", displayName, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: ONE_DAY
    })

    return Response.json({ success: true })

  } catch (err) {
    console.error("LOGIN ERROR:", err)

    return Response.json({
      success: false,
      error: "Kullanıcı adı veya şifre hatalı"
    })
  } finally {
    // 🔥 LDAP connection kapat (çok kritik)
    if (client) {
      try {
        client.unbind()
      } catch {}
    }
  }
}