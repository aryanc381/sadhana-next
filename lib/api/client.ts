const API_BASE_URL = "/api/v1"

export async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  })

  const body = await response.json()
  if (!response.ok) throw new Error(body?.message ?? "Something went wrong")
  return body as T
}
