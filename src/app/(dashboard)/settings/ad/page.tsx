"use client"

import { useState } from "react"

export default function ADSettingsPage() {
  const [form, setForm] = useState({
    host: "",
    domain: "",
    username: "",
    password: ""
  })

  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")

  const handleChange = (e: any) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e: any) => {
    e.preventDefault()
    setLoading(true)
    setMessage("")

    const res = await fetch("/api/settings/ad", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(form)
    })

    const data = await res.json()

    if (data.success) {
      setMessage("Kaydedildi ✅")
    } else {
      setMessage("Hata ❌")
    }

    setLoading(false)
  }

  return (
    <div className="max-w-xl mx-auto mt-10 p-6 border rounded">
      <h1 className="text-xl font-bold mb-4">AD Ayarları</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          name="host"
          placeholder="Host (10.135.140.20)"
          className="w-full border p-2"
          onChange={handleChange}
        />

        <input
          name="domain"
          placeholder="Domain (univera.local)"
          className="w-full border p-2"
          onChange={handleChange}
        />

        <input
          name="username"
          placeholder="Username"
          className="w-full border p-2"
          onChange={handleChange}
        />

        <input
          name="password"
          type="password"
          placeholder="Password"
          className="w-full border p-2"
          onChange={handleChange}
        />

        <button
          disabled={loading}
          className="bg-black text-white px-4 py-2"
        >
          {loading ? "Kaydediliyor..." : "Kaydet"}
        </button>
      </form>

      {message && <p className="mt-4">{message}</p>}
    </div>
  )
}