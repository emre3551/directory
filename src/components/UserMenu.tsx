"use client"

import { useState } from "react"

export default function UserMenu({ displayName }: { displayName: string }) {
  const [open, setOpen] = useState(false)

  const handleLogout = async () => {
    await fetch("/api/auth/logout", {
      method: "POST"
    })

    window.location.href = "/login"
  }

  return (
    <div className="relative">
      <div
        onClick={() => setOpen(!open)}
        className="text-sm text-gray-700 cursor-pointer flex items-center gap-1"
      >
        {displayName}
        <span className="text-xs">▼</span>
      </div>

      {open && (
        <div className="absolute right-0 mt-2 w-44 bg-white border shadow-md rounded-xl overflow-hidden">
          <button
            onClick={handleLogout}
            className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
          >
            Çıkış Yap
          </button>
        </div>
      )}
    </div>
  )
}