export const API = import.meta.env.VITE_API_URL ?? '/api'

export type Role = 'org_admin' | 'org_member' | 'org_viewer'

export interface User {
  user_id: string
  email: string
  first_name: string
  last_name: string
  roles: { asso_id: string; asso_name: string, role: Role }[]
}

export const roleIn = (user: User | null, asso_id: string) =>
  user?.roles.find((r) => r.asso_id === asso_id)?.role

export interface Permission {
  asso_id: string
  user_id: string
  permission: string
}

export interface Picture {
  picture_id: number
  asso_id: string
  path: string
}

export interface List_Service {
  list_service_id: number
  asso_id: string
  name: string
  approximative_cost: number
  approximative_time: string
  description: string
  path: string
}

export interface Ongoing_Service {
  service_id: number
  asso_id: string
  client_id: string
  type_service_id: number
  created_at: string
  end_at: string
  status: string
  context: string
}

export interface List_Detailed_Service {
  list_detailled_service_id: number
  asso_id: string
  asso_name: string
  name: string
  approximative_cost: number
  approximative_time: string
  description: string
  path: string
  has_requests: boolean
  archived: boolean
}

export interface Associations {
  asso_id: string
  name: string
  status: number
}

export function request(method: string, path: string, body?: object) {
  return fetch(`${API}${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })
}

export const get = (path: string) => request('GET', path)
export const post = (path: string, body?: object) => request('POST', path, body)
export const put = (path: string, body: object) => request('PUT', path, body)
export const patch = (path: string, body: object) => request('PATCH', path, body)
export const del = (path: string) => request('DELETE', path)

export const logo = (asso_name: string) =>
  `/logo_${asso_name.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '')}.png`

export async function fetchMe(): Promise<User | null> {
  const res = await fetch(`${API}/auth/me`)
  if (res.status == 401) return null
  if (!res.ok) throw new Error('GET /auth/me failed', { cause: res.status })
  return res.json()
}


export interface ServiceIn {
  name: string
  approximative_cost: number
  approximative_time: string
  description: string
  path: string
}

