import { apiFetch } from "./api"
import type { User, AuthTokens } from "@dz/types"

export async function login(email: string, password: string): Promise<{ user: User } & AuthTokens> {
  const res = await apiFetch<{ data: { user: User } & AuthTokens }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  })

  localStorage.setItem("access_token", res.data.accessToken)
  localStorage.setItem("refresh_token", res.data.refreshToken)
  return res.data
}

export async function register(name: string, email: string, password: string) {
  const res = await apiFetch<{ data: { user: User } & AuthTokens }>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  })

  localStorage.setItem("access_token", res.data.accessToken)
  localStorage.setItem("refresh_token", res.data.refreshToken)
  return res.data
}

export async function logout() {
  const refreshToken = localStorage.getItem("refresh_token")
  await apiFetch("/api/auth/logout", {
    method: "POST",
    body: JSON.stringify({ refreshToken }),
  }).catch(() => {})

  localStorage.removeItem("access_token")
  localStorage.removeItem("refresh_token")
}

export async function getMe(): Promise<User | null> {
  try {
    const res = await apiFetch<{ data: User }>("/api/auth/me")
    return res.data
  } catch {
    return null
  }
}
