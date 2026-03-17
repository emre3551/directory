import { cookies } from "next/headers"
import Link from "next/link"
import UserMenu from "@/components/UserMenu"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const cookieStore = await cookies()

  const displayName =
    cookieStore.get("displayName")?.value ||
    cookieStore.get("session")?.value ||
    "User"

  return (
    <div className="flex h-screen bg-gray-100">

      {/* SIDEBAR */}
      <div className="w-60 bg-white border-r p-4 flex flex-col">
        <h2 className="text-lg font-bold mb-6 text-gray-800">
          DirectoryFlow
        </h2>

        <div>
          <div className="flex justify-between items-center text-gray-700 px-2 py-2 rounded-lg bg-gray-100">
            <span className="font-medium">Panel Ayarları</span>
          </div>

          <div className="ml-2 mt-2 space-y-1">
            <Link
              href="/settings/ad"
              className="block px-3 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100"
            >
              AD Ayarları
            </Link>
          </div>
        </div>
      </div>

      {/* CONTENT */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* TOPBAR */}
        <div className="h-14 bg-white border-b flex items-center justify-between px-6 shadow-sm">
          <span className="font-semibold text-gray-800">
            Dashboard
          </span>

          {/* 🔥 USER MENU COMPONENT */}
          <UserMenu displayName={displayName} />
        </div>

        {/* PAGE */}
        <div className="p-6 overflow-auto">
          {children}
        </div>

      </div>
    </div>
  )
}