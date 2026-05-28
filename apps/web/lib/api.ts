const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001"

async function getToken(): Promise<string | null> {
  if (typeof window === "undefined") return null
  return localStorage.getItem("access_token")
}

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = localStorage.getItem("refresh_token")
  if (!refreshToken) return null

  const res = await fetch(`${API_URL}/api/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  })

  if (!res.ok) {
    localStorage.removeItem("access_token")
    localStorage.removeItem("refresh_token")
    return null
  }

  const { data } = await res.json()
  localStorage.setItem("access_token", data.accessToken)
  localStorage.setItem("refresh_token", data.refreshToken)
  return data.accessToken
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  let token = await getToken()

  const makeRequest = async (accessToken: string | null) => {
    return fetch(`${API_URL}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        ...init?.headers,
      },
    })
  }

  let res = await makeRequest(token)

  if (res.status === 401 && token) {
    token = await refreshAccessToken()
    res = await makeRequest(token)
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Unknown error" }))
    throw new Error(err.error ?? `HTTP ${res.status}`)
  }

  return res.json()
}

export async function apiStream(path: string, body: unknown, onChunk: (text: string) => void): Promise<void> {
  const token = await getToken()

  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  })

  if (!res.ok || !res.body) throw new Error("Stream failed")

  const reader = res.body.getReader()
  const decoder = new TextDecoder()

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    onChunk(decoder.decode(value, { stream: true }))
  }
}
